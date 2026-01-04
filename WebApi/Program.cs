using Application.IService;
using Application.Service;
using Microsoft.EntityFrameworkCore;
using Application.Services;
using Application.Services.Organization;
using Application.Services.Representative;
using Application.Services.Staff;
using Application.Services.StorageArea;
using Application.Services.VesselType;
using Application.Services.PhysicalResource;
using DataModel.Repository;
using DataModel.Mapper;
using Domain.Factory;
using Domain.IRepository;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims; 
using System.Text.Json;
using System.Linq;
using WebApi.Authorization;
using WebApi.Services.OperationPlans;

var builder = WebApplication.CreateBuilder(args);

// Helper to evaluate roles ignoring casing because Keycloak issues lowercase realm roles
bool HasAnyRole(ClaimsPrincipal? user, params string[] roles)
{
    if (user == null) return false;

    string NormalizeRole(string? role) => role?
        .Replace("-", string.Empty)
        .Replace("_", string.Empty)
        .ToLowerInvariant() ?? string.Empty;

    var normalizedRequired = roles
        .Where(r => !string.IsNullOrWhiteSpace(r))
        .Select(NormalizeRole)
        .Where(r => !string.IsNullOrWhiteSpace(r))
        .ToArray();

    var rawRoles = new List<string>();
    rawRoles.AddRange(user.Claims
        .Where(c => c.Type == ClaimTypes.Role || c.Type == "roles")
        .Select(c => c.Value)
        .Where(v => !string.IsNullOrWhiteSpace(v)));

    void AddRolesFromRealmAccess(string? claimValue)
    {
        if (string.IsNullOrWhiteSpace(claimValue)) return;
        try
        {
            using var doc = JsonDocument.Parse(claimValue);
            if (doc.RootElement.TryGetProperty("roles", out var rolesElement) &&
                rolesElement.ValueKind == JsonValueKind.Array)
            {
                foreach (var role in rolesElement.EnumerateArray())
                {
                    var value = role.GetString();
                    if (!string.IsNullOrWhiteSpace(value))
                    {
                        rawRoles.Add(value);
                    }
                }
            }
        }
        catch
        {
            // Ignore malformed role claims.
        }
    }

    void AddRolesFromResourceAccess(string? claimValue)
    {
        if (string.IsNullOrWhiteSpace(claimValue)) return;
        try
        {
            using var doc = JsonDocument.Parse(claimValue);
            if (doc.RootElement.ValueKind != JsonValueKind.Object) return;

            foreach (var client in doc.RootElement.EnumerateObject())
            {
                if (client.Value.ValueKind != JsonValueKind.Object) continue;
                if (!client.Value.TryGetProperty("roles", out var rolesElement) ||
                    rolesElement.ValueKind != JsonValueKind.Array)
                {
                    continue;
                }

                foreach (var role in rolesElement.EnumerateArray())
                {
                    var value = role.GetString();
                    if (!string.IsNullOrWhiteSpace(value))
                    {
                        rawRoles.Add(value);
                    }
                }
            }
        }
        catch
        {
            // Ignore malformed role claims.
        }
    }

    AddRolesFromRealmAccess(user.FindFirst("realm_access")?.Value);
    AddRolesFromResourceAccess(user.FindFirst("resource_access")?.Value);

    var userRoles = rawRoles
        .Select(NormalizeRole)
        .Where(v => !string.IsNullOrWhiteSpace(v));

    return userRoles.Any(userRole =>
        normalizedRequired.Any(role => string.Equals(userRole, role, StringComparison.OrdinalIgnoreCase)));
}

// 🔧 Load local configuration file for sensitive data (e.g., SMTP credentials)
// appsettings.Local.json should NOT be committed to Git
builder.Configuration.AddJsonFile("appsettings.Local.json", optional: true, reloadOnChange: true);

builder.Services.AddControllers();
builder.Services.AddSingleton<OperationPlanStore>();

// Configure DbContext depending on environment
if (string.Equals(builder.Environment.EnvironmentName, "Testing", StringComparison.OrdinalIgnoreCase))
{
    // During integration tests we replace the provider in the test factory, but
    // make the default here to an in-memory SQLite in case the tests rely on it.
    builder.Services.AddDbContext<AbsanteeContext>(opt =>
    {
        opt.UseSqlite("DataSource=:memory:");
    });
}
else
{
    builder.Services.AddDbContext<AbsanteeContext>(opt =>
        opt.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection"))
    );
}

// Swagger toggle: default ON (can disable via Swagger:Enabled=false)
var enableSwagger = builder.Configuration.GetValue<bool?>("Swagger:Enabled") ?? true;

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// ===============================
// Authorization policies (RBAC)
// ===============================
builder.Services.AddAuthorization(options =>
{
    // Require authentication by default (explicitly bypassed with [AllowAnonymous])
    options.FallbackPolicy = new AuthorizationPolicyBuilder()
        .RequireAuthenticatedUser()
        .Build();

    options.AddPolicy("AdminOnly", policy => policy.RequireAssertion(ctx => HasAnyRole(ctx.User, "admin")));
    options.AddPolicy("PortAuthorityOrAdmin", policy => policy.RequireAssertion(ctx => HasAnyRole(ctx.User, "admin", "portauthorityofficer")));
    options.AddPolicy("LogisticsOrAdmin", policy => policy.RequireAssertion(ctx => HasAnyRole(ctx.User, "admin", "logisticsoperator")));
    options.AddPolicy("ShippingAgentOrAdmin", policy => policy.RequireAssertion(ctx => HasAnyRole(ctx.User, "admin", "shippingagentrepresentative")));
    options.AddPolicy("NotificationReaders", policy => policy.RequireAssertion(ctx => HasAnyRole(ctx.User, "admin", "portauthorityofficer", "shippingagentrepresentative")));
    options.AddPolicy("AllRoles", policy => policy.RequireAssertion(ctx => HasAnyRole(ctx.User, "admin", "portauthorityofficer", "shippingagentrepresentative", "logisticsoperator", "viewer")));
});
builder.Services.AddScoped<IClaimsTransformation, ClaimsTransformation>();
builder.Services.AddSingleton<IAuthorizationHandler, RoleAuthorizationHandler>();

// ===============================
// 🔹 Authentication (Keycloak Integration)
// ===============================
var keycloakAuthority = builder.Configuration["Keycloak:Authority"]
                        ?? builder.Configuration["KEYCLOAK_AUTHORITY"]
                        ?? "http://localhost:8080/realms/absantee";

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.Authority = keycloakAuthority;
        options.RequireHttpsMetadata = false;
        
        // FIX: Force the Backchannel to use the internal Docker URL for Keycloak
        // This overrides the metadata discovery to ensure we can reach Keycloak
        // even if it advertises 'localhost' as its issuer.
        options.MetadataAddress = $"{keycloakAuthority}/.well-known/openid-configuration";
        options.BackchannelHttpHandler = new HttpClientHandler
        {
            ServerCertificateCustomValidationCallback = HttpClientHandler.DangerousAcceptAnyServerCertificateValidator
        };

        // Valide explicitamente a audience/cliente configurado no Keycloak
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateAudience = false,
            ValidateIssuer = !builder.Environment.IsDevelopment(),
            NameClaimType = "preferred_username",
            RoleClaimType = ClaimTypes.Role,
            // Ensure we accept the issuer even if it differs slightly (e.g. http vs https or localhost vs keycloak)
            ValidIssuers = new[] { keycloakAuthority, "http://localhost:8080/realms/absantee", "http://keycloak:8080/realms/absantee" }
        };

        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = ctx =>
            {
                try
                {
                    var loggerFactory = ctx.HttpContext.RequestServices.GetService<ILoggerFactory>();
                    var logger = loggerFactory?.CreateLogger("JwtAuthentication");
                    var auth = ctx.Request.Headers["Authorization"].FirstOrDefault();
                    logger?.LogDebug("OnMessageReceived Authorization header: {Auth}", auth ?? "(none)");
                }
                catch { }
                return Task.CompletedTask;
            },
            OnTokenValidated = ctx =>
            {
                try
                {
                    var loggerFactory = ctx.HttpContext.RequestServices.GetService<ILoggerFactory>();
                    var logger = loggerFactory?.CreateLogger("JwtAuthentication");

                    var subject = ctx.Principal?.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? ctx.Principal?.FindFirst("sub")?.Value;
                    logger?.LogInformation("Token validated for subject: {Subject}", subject ?? "(unknown)");

                    // Log a summary of claims (avoid logging sensitive token content)
                    var claims = ctx.Principal?.Claims.Select(c => new { c.Type, c.Value }).ToList();
                    if (claims != null)
                        logger?.LogDebug("Claims: {Claims}", System.Text.Json.JsonSerializer.Serialize(claims));
                }
                catch { }

                // Mapear roles do Keycloak (realm_access.roles) para ClaimTypes.Role
                var jwt = ctx.SecurityToken as JwtSecurityToken;
                var realmAccess = jwt?.Claims.FirstOrDefault(c => c.Type == "realm_access")?.Value;
                if (!string.IsNullOrEmpty(realmAccess))
                {
                    try
                    {
                        using var doc = JsonDocument.Parse(realmAccess);
                        if (doc.RootElement.TryGetProperty("roles", out var roles))
                        {
                            var id = new ClaimsIdentity();
                            foreach (var r in roles.EnumerateArray())
                            {
                                var role = r.GetString();
                                if (!string.IsNullOrEmpty(role))
                                    id.AddClaim(new Claim(ClaimTypes.Role, role));
                            }
                            if (id.Claims.Any())
                                ctx.Principal?.AddIdentity(id);
                        }
                    }
                    catch { /* swallow parse errors; logging can be adicionado */ }
                }
                return Task.CompletedTask;
            },
            OnAuthenticationFailed = ctx =>
            {
                try
                {
                    var loggerFactory = ctx.HttpContext.RequestServices.GetService<ILoggerFactory>();
                    var logger = loggerFactory?.CreateLogger("JwtAuthentication");
                    logger?.LogError(ctx.Exception, "JWT authentication failed: {Message}", ctx.Exception?.Message);
                }
                catch { }
                return Task.CompletedTask;
            },
            OnChallenge = context =>
            {
                try
                {
                    var loggerFactory = context.HttpContext.RequestServices.GetService<ILoggerFactory>();
                    var logger = loggerFactory?.CreateLogger("JwtAuthentication");
                    logger?.LogWarning("JWT challenge triggered. Error: {Error}, ErrorDescription: {ErrorDescription}", context.Error, context.ErrorDescription);
                }
                catch { }
                return Task.CompletedTask;
            }
        };
    });

// ===============================
// 🔹 CORS
// ===============================
var allowedOrigins = builder.Configuration["CORS:AllowedOrigins"] ?? "http://localhost:4200,http://10.9.10.31:4200,http://localhost:80,http://10.9.10.31:80";
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularDevClient", policy =>
    {
        policy.WithOrigins(allowedOrigins.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

// ===============================
// 🔹 Colaborator Services
// ===============================
builder.Services.AddScoped<IColaboratorRepository, ColaboratorRepository>();
builder.Services.AddTransient<IColaboratorFactory, ColaboratorFactory>();
builder.Services.AddTransient<ColaboratorMapper>();
builder.Services.AddScoped<ColaboratorService>();

// ===============================
// 🔹 VesselType Services
// ===============================
builder.Services.AddScoped<IVesselTypeRepository, VesselTypeRepository>();
builder.Services.AddScoped<IVesselTypeFactory, VesselTypeFactory>();
builder.Services.AddScoped<IVesselTypeService, VesselTypeService>();

// ===============================
// 🔹 Dock Services
// ===============================
builder.Services.AddScoped<IDockRepository, DockRepository>();
builder.Services.AddTransient<IDockFactory, DockFactory>();
builder.Services.AddScoped<IDockService, DockService>();

// ===============================
// 🔹 Vessel Services
// ===============================
builder.Services.AddScoped<IVesselRepository, VesselRepository>();
builder.Services.AddScoped<IVesselFactory, VesselFactory>();
builder.Services.AddScoped<IVesselService, VesselService>();

// ===============================
// 🔹 StorageArea Services
// ===============================
builder.Services.AddScoped<IStorageAreaRepository, StorageAreaRepository>();
builder.Services.AddScoped<IStorageAreaService, StorageAreaService>();
builder.Services.AddTransient<IStorageAreaFactory, StorageAreaFactory>();

// ===============================
// 🔹 Representative Services
// ===============================
builder.Services.AddScoped<IRepresentativeService, RepresentativeService>();
builder.Services.AddScoped<IRepresentativeRepository, RepresentativeRepository>();
builder.Services.AddScoped<IOrganizationRepository, OrganizationRepository>();
builder.Services.AddScoped<IOrganizationService, OrganizationService>();

// ===============================
// 🔹 Staff Services
// ===============================
builder.Services.AddScoped<IStaffService, StaffService>();
builder.Services.AddScoped<IStaffRepository, StaffRepository>();
builder.Services.AddTransient<IStaffFactory, StaffFactory>();

builder.Services.AddScoped<IVesselVisitNotificationRepository, VesselVisitNotificationRepository>();
builder.Services.AddScoped<IVesselVisitNotificationService, VesselVisitNotificationService>();
builder.Services.AddTransient<IVesselVisitNotificationFactory, VesselVisitNotificationFactory>();

// Register Qualification dependencies
builder.Services.AddScoped<Domain.IRepository.IQualificationRepository, DataModel.Repository.QualificationRepository>();
builder.Services.AddTransient<Domain.Factory.IQualificationFactory, Domain.Factory.QualificationFactory>();
builder.Services.AddScoped<Application.Services.Qualification.IQualificationService, Application.Services.Qualification.QualificationService>();

// ===============================
// 🔹 PhysicalResource Services
// ===============================
builder.Services.AddScoped<IPhysicalResourceRepository, PhysicalResourceRepository>();
builder.Services.AddTransient<Domain.Factory.IPhysicalResourceFactory, Domain.Factory.PhysicalResourceFactory>();
builder.Services.AddTransient<Application.Mappers.PhysicalResourceMapper>();
builder.Services.AddScoped<IPhysicalResourceService, PhysicalResourceService>();

// ===============================
// 🔹 UnitOfWork
// ===============================
builder.Services.AddScoped<UnitOfWork.IUnitOfWork, UnitOfWork.UnitOfWork>();

// ===============================
// 🔹 ComplementaryTaskCategory Services
// ===============================
builder.Services.AddScoped<Domain.IRepository.IComplementaryTaskCategoryRepository, DataModel.Repository.ComplementaryTaskCategoryRepository>();
builder.Services.AddScoped<Application.Services.ComplementaryTaskCategory.IComplementaryTaskCategoryService, Application.Services.ComplementaryTaskCategory.ComplementaryTaskCategoryService>();

// ===============================
// 🔹 User Services
// ===============================
builder.Services.AddScoped<Application.Services.User.IUserService, Application.Services.User.UserService>();
builder.Services.AddScoped<Domain.IRepository.IUserRepository, DataModel.Repository.UserRepository>();
builder.Services.AddScoped<Application.Mappers.UserMapper>();

// ===============================
// 🔹 Activation Services (US 3.2.6)
// ===============================
builder.Services.AddScoped<Application.Services.Activation.IActivationService, Application.Services.Activation.ActivationService>();
builder.Services.AddScoped<Domain.IRepository.IActivationTokenRepository, DataModel.Repository.ActivationTokenRepository>();

// ===============================
// 🔹 Email Service (US 3.2.6)
// ===============================
builder.Services.AddScoped<Application.Services.EmailService.IEmailService, Application.Services.EmailService.EmailService>();

// ===============================
// 🔹 Privacy & GDPR
// ===============================
builder.Services.AddScoped<Domain.IRepository.IPrivacyPolicyRepository, DataModel.Repository.PrivacyPolicyRepository>();
builder.Services.AddScoped<Domain.IRepository.IPolicyAcknowledgementRepository, DataModel.Repository.PolicyAcknowledgementRepository>();
builder.Services.AddScoped<Domain.IRepository.IDataRightsRequestRepository, DataModel.Repository.DataRightsRequestRepository>();
builder.Services.AddScoped<Application.Services.Privacy.IPrivacyPolicyService, Application.Services.Privacy.PrivacyPolicyService>();
builder.Services.AddScoped<Application.Services.Privacy.IDataRightsService, Application.Services.Privacy.DataRightsService>();

// ===============================
// 🔹 HttpClient for OAuth token exchange
// ===============================
builder.Services.AddHttpClient();

var app = builder.Build();

// ===============================
// 🔹 DB Migrations (optional in dev)
// ===============================
if (!builder.Environment.IsEnvironment("Testing"))
{
    using (var scope = app.Services.CreateScope())
    {
        var db = scope.ServiceProvider.GetRequiredService<AbsanteeContext>();
        db.Database.Migrate();
    }
}
else
{
    // During tests we rely on the test factory or tests themselves to create the DB schema.
}

// ===============================
// 🔹 Middleware Pipeline
// ===============================
if (enableSwagger)
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

//app.UseHttpsRedirection();

app.UseCors("AllowAngularDevClient");


app.UseAuthentication();
// Log unauthorized/forbidden attempts
app.Use(async (context, next) =>
{
    await next();
    if (context.Response.StatusCode == StatusCodes.Status401Unauthorized ||
        context.Response.StatusCode == StatusCodes.Status403Forbidden)
    {
        var logger = context.RequestServices.GetService<ILoggerFactory>()?.CreateLogger("Authorization");
        var user = context.User?.Identity?.IsAuthenticated == true ? context.User.Identity?.Name : "anonymous";
        logger?.LogWarning("Blocked request {Method} {Path} returned {Status} for user {User}",
            context.Request.Method, context.Request.Path, context.Response.StatusCode, user);
    }
});
app.Use(async (context, next) =>
{
    if (context.User.Identity?.IsAuthenticated == true)
    {
        var externalId = context.User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value
                      ?? context.User.FindFirst("sub")?.Value;
        var roles = context.User.Claims
            .Where(c => c.Type == ClaimTypes.Role || c.Type == "roles" || c.Type == "realm_access")
            .SelectMany(c =>
            {
                if (c.Type == "realm_access")
                {
                    try
                    {
                        using var doc = JsonDocument.Parse(c.Value);
                        if (doc.RootElement.TryGetProperty("roles", out var rolesElement))
                        {
                            return rolesElement.EnumerateArray().Select(r => r.GetString()).Where(s => s != null).Cast<string>().ToArray();
                        }
                    }
                    catch { }
                    return Enumerable.Empty<string>();
                }
                else if (c.Type == "roles")
                {
                    return c.Value.Split(',').Select(r => r.Trim());
                }
                else
                {
                    return new[] { c.Value };
                }
            })
            .Where(r => !string.IsNullOrEmpty(r))
            .ToList();
        var logger = context.RequestServices.GetService<ILoggerFactory>()?.CreateLogger("UserSync");

        var allClaims = context.User.Claims.Select(c => $"{c.Type}: {c.Value}").ToList();

        if (!string.IsNullOrEmpty(externalId) && roles.Any())
        {
            // Normalize roles to avoid case-sensitivity issues coming from Keycloak token casing
            var normalizedRoles = roles
                .Where(r => !string.IsNullOrWhiteSpace(r))
                .Select(r => r.Trim()
                    .Replace("-", string.Empty)
                    .Replace("_", string.Empty)
                    .ToLowerInvariant())
                .ToList();

            using var scope = context.RequestServices.CreateScope();
            var dbContext = scope.ServiceProvider.GetRequiredService<AbsanteeContext>();

            var userDataModel = await dbContext.Users.FirstOrDefaultAsync(u => u.ExternalId == externalId);
            
            // Determine highest role
            string highestRoleStr;
            if (normalizedRoles.Contains("admin"))
            {
                highestRoleStr = "Admin";
            }
            else if (normalizedRoles.Contains("portauthorityofficer") || normalizedRoles.Contains("manager") || normalizedRoles.Contains("dockmanager") || normalizedRoles.Contains("vesselmanager"))
            {
                highestRoleStr = "PortAuthorityOfficer";
            }
            else if (normalizedRoles.Contains("logisticsoperator") || normalizedRoles.Contains("hr") || normalizedRoles.Contains("employee"))
            {
                highestRoleStr = "LogisticsOperator";
            }
            else if (normalizedRoles.Contains("shippingagentrepresentative") || normalizedRoles.Contains("representative"))
            {
                highestRoleStr = "ShippingAgentRepresentative";
            }
            else
            {
                highestRoleStr = "Viewer";
            }

            logger?.LogInformation("[UserSync] ExternalId {ExternalId} roles {Roles} mapped to {HighestRole}", externalId, string.Join(",", normalizedRoles), highestRoleStr);

            if (userDataModel == null)
            {
                // Create user if not exists
                var name = context.User.FindFirst("name")?.Value ?? "Unknown";
                var email = context.User.FindFirst("email")?.Value ?? $"unknown-{externalId}@auto.local";

                userDataModel = new DataModel.Model.UserDataModel
                {
                    ExternalId = externalId,
                    Email = email,
                    Name = name,
                    Role = highestRoleStr,
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                dbContext.Users.Add(userDataModel);
                await dbContext.SaveChangesAsync();
            }
            else
            {
                // Only update when the stored role differs to avoid unnecessary writes
                if (!string.Equals(userDataModel.Role, highestRoleStr, StringComparison.Ordinal))
                {
                    // Update role using direct SQL query for reliability
                    try
                    {
                        await dbContext.Database.ExecuteSqlRawAsync(
                            "UPDATE Users SET Role = {0}, UpdatedAt = {1} WHERE ExternalId = {2}",
                            highestRoleStr, DateTime.UtcNow, externalId
                        );
                    }
                    catch (Exception ex)
                    {
                        logger?.LogError(ex, $"[UserSync] SQL update failed for user {externalId}");
                    }
                }
            }
        }
    }

    await next();
});
app.UseAuthorization();

app.MapControllers();

app.MapGet("/", () => Results.Content("Absantee OK", "text/plain"));
app.Run();

public partial class Program { }
