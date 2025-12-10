using System.Security.Claims;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;
using OEM.Backend.Models;
using OEM.Backend.Services;

var builder = WebApplication.CreateBuilder(args);

// Helper: RBAC/ABAC style permission checkers
bool HasAnyRole(ClaimsPrincipal? user, params string[] roles)
{
    if (user == null) return false;
    var normalizedRequired = roles
        .Where(r => !string.IsNullOrWhiteSpace(r))
        .Select(r => r.Replace("-", string.Empty).Replace("_", string.Empty).ToLowerInvariant())
        .ToArray();

    var userRoles = new List<string>();

    // Direct role claims
    userRoles.AddRange(user.Claims
        .Where(c => c.Type == ClaimTypes.Role || c.Type == "roles")
        .Select(c => c.Value));

    // Keycloak realm_access / resource_access
    foreach (var claim in user.Claims.Where(c => c.Type == "realm_access" || c.Type == "resource_access"))
    {
        try
        {
            using var doc = System.Text.Json.JsonDocument.Parse(claim.Value);
            if (doc.RootElement.TryGetProperty("roles", out var rolesArray) && rolesArray.ValueKind == System.Text.Json.JsonValueKind.Array)
            {
                userRoles.AddRange(rolesArray.EnumerateArray().Select(x => x.GetString() ?? string.Empty));
            }
            else
            {
                foreach (var prop in doc.RootElement.EnumerateObject())
                {
                    if (prop.Value.ValueKind == System.Text.Json.JsonValueKind.Object &&
                        prop.Value.TryGetProperty("roles", out var ra) &&
                        ra.ValueKind == System.Text.Json.JsonValueKind.Array)
                    {
                        userRoles.AddRange(ra.EnumerateArray().Select(x => x.GetString() ?? string.Empty));
                    }
                }
            }
        }
        catch
        {
            // ignore parsing issues
        }
    }

    userRoles = userRoles
        .Select(c => c?.Replace("-", string.Empty).Replace("_", string.Empty).ToLowerInvariant())
        .Where(v => !string.IsNullOrWhiteSpace(v))
        .ToList();

    return userRoles.Any(role => normalizedRequired.Any(required => string.Equals(role, required, StringComparison.OrdinalIgnoreCase)));
}

bool HasAnyPermission(ClaimsPrincipal? user, params string[] permissions)
{
    if (user == null) return false;
    var required = permissions.Where(p => !string.IsNullOrWhiteSpace(p)).Select(p => p.ToLowerInvariant()).ToArray();
    var fromSingle = user.FindAll("permission").Select(c => c.Value);
    var fromPlural = user.FindAll("permissions").SelectMany(c => c.Value.Split(new[] { ' ', ',', ';' }, StringSplitOptions.RemoveEmptyEntries));
    var userPerms = fromSingle.Concat(fromPlural).Select(p => p.ToLowerInvariant());
    return userPerms.Any(p => required.Contains(p));
}

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
    {
        Title = "OEM API",
        Version = "v1",
        Description = "Operations & Execution Management service (Sprint C)",
        Contact = new Microsoft.OpenApi.Models.OpenApiContact { Name = "Absantee Team" }
    });

    var xmlFile = $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
    if (File.Exists(xmlPath))
    {
        options.IncludeXmlComments(xmlPath);
    }
});

// Simple in-memory stores to keep the module standalone
builder.Services.AddSingleton<IEntityStore<OperationPlan>, InMemoryEntityStore<OperationPlan>>();
builder.Services.AddSingleton<IEntityStore<VesselVisitExecution>, InMemoryEntityStore<VesselVisitExecution>>();
builder.Services.AddSingleton<IEntityStore<IncidentType>, InMemoryEntityStore<IncidentType>>();
builder.Services.AddSingleton<IEntityStore<Incident>, InMemoryEntityStore<Incident>>();
builder.Services.AddSingleton<IEntityStore<ComplementaryTaskCategory>, InMemoryEntityStore<ComplementaryTaskCategory>>();
builder.Services.AddSingleton<IEntityStore<ComplementaryTask>, InMemoryEntityStore<ComplementaryTask>>();

// Validation service for operation plans (US 4.1.4)
builder.Services.AddScoped<IOperationPlanValidationService, OperationPlanValidationService>();

// HttpClient for external API calls (US 4.1.5)
builder.Services.AddHttpClient();

// CORS for SPA integration
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowSpa", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Authentication (reuse Keycloak/JWT approach)
var keycloakAuthority = builder.Configuration["Keycloak:Authority"]
                        ?? builder.Configuration["KEYCLOAK_AUTHORITY"]
                        ?? "http://localhost:8080/realms/absantee";

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.Authority = keycloakAuthority;
        options.RequireHttpsMetadata = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateAudience = false,
            ValidateIssuer = !builder.Environment.IsDevelopment(),
            NameClaimType = "preferred_username",
            RoleClaimType = ClaimTypes.Role
        };
    });

// Authorization policies: RBAC + ABAC via permission claims
builder.Services.AddAuthorization(options =>
{
    options.FallbackPolicy = new AuthorizationPolicyBuilder()
        .RequireAuthenticatedUser()
        .Build();

    options.AddPolicy("Operations.Read", policy => policy.RequireAssertion(ctx =>
        HasAnyRole(ctx.User, "admin", "portauthorityofficer", "logisticsoperator", "viewer") ||
        HasAnyPermission(ctx.User, "view_operations", "view_all", "manage_operations")
    ));

    options.AddPolicy("Operations.Write", policy => policy.RequireAssertion(ctx =>
        HasAnyRole(ctx.User, "admin", "portauthorityofficer", "logisticsoperator") ||
        HasAnyPermission(ctx.User, "manage_operations", "edit_all")
    ));
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowSpa");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
