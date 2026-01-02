using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using DataModel.Repository;
using Domain.IRepository;
using Application.Services.User;
using Application.Mappers;
using WebApi.Authorization;
using WebApi.Middleware;
using Microsoft.AspNetCore.Authorization;

namespace WebApi
{
	public class Startup
	{
		public Startup(IConfiguration configuration)
		{
			Configuration = configuration;
		}

		public IConfiguration Configuration { get; }

		public virtual void ConfigureServices(IServiceCollection services)
		{
			services.AddControllers();

			// Swagger + DB Context
			services
				.AddEndpointsApiExplorer()
				.AddSwaggerGen();

			services.AddDbContext<AbsanteeContext>(options =>
			{
				options.UseNpgsql(Configuration.GetConnectionString("DefaultConnection"));

			});


			// ===============================
			// 🔹 JWT Bearer Authentication (Keycloak)
			// ===============================
			services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
				.AddJwtBearer(options =>
				{
					options.Authority = Configuration["Keycloak:Authority"];
					// options.Audience = Configuration["Keycloak:Audience"];
					options.RequireHttpsMetadata = Configuration.GetValue<bool>("Keycloak:RequireHttpsMetadata");

					options.TokenValidationParameters = new TokenValidationParameters
					{
						ValidateIssuer = true,
						// NOTE: In local/dev environments the access_token's `aud` claim
						// may not match the backend audience configured in appsettings.
						// For development convenience we disable audience validation here
						// so the API accepts tokens issued for the realm/clients. Remove
						// or change this in production to enforce proper audience checks.
						ValidateAudience = false,
						ValidateLifetime = true,
						ValidateIssuerSigningKey = true,
						ClockSkew = TimeSpan.Zero
					};

					options.Events = new JwtBearerEvents
					{
						OnAuthenticationFailed = context =>
						{
							Console.WriteLine($"❌ Authentication failed: {context.Exception.Message}");
							return Task.CompletedTask;
						},
						OnTokenValidated = _ =>
						{
							Console.WriteLine("✅ Token validated successfully");
							return Task.CompletedTask;
						}
					};
				});

			// ===============================
			// 🔹 US 3.2.4: Role-Based Authorization (RBAC)
			// ===============================
			services.AddScoped<Microsoft.AspNetCore.Authentication.IClaimsTransformation, ClaimsTransformation>();
			services.AddSingleton<IAuthorizationHandler, RoleAuthorizationHandler>();

			services.AddAuthorization(options =>
			{
				// Define role-based policies aligned with domain roles
				options.AddPolicy("AdminOnly", policy =>
					policy.Requirements.Add(new RoleRequirement("Admin")));

				options.AddPolicy("PortAuthorityOrAdmin", policy =>
					policy.Requirements.Add(new RoleRequirement("Admin", "PortAuthorityOfficer")));

				options.AddPolicy("LogisticsOrAdmin", policy =>
					policy.Requirements.Add(new RoleRequirement("Admin", "LogisticsOperator")));

				options.AddPolicy("ShippingAgentOrAdmin", policy =>
					policy.Requirements.Add(new RoleRequirement("Admin", "ShippingAgentRepresentative")));

				options.AddPolicy("NotificationReaders", policy =>
					policy.Requirements.Add(new RoleRequirement("Admin", "PortAuthorityOfficer", "ShippingAgentRepresentative")));

				options.AddPolicy("AllRoles", policy =>
					policy.Requirements.Add(new RoleRequirement("Admin", "PortAuthorityOfficer", "ShippingAgentRepresentative", "LogisticsOperator", "Viewer")));

				// Fallback policy: require authenticated users
				options.FallbackPolicy = new AuthorizationPolicyBuilder()
					.RequireAuthenticatedUser()
					.Build();
			});

			// ===============================
			// 🔹 CORS for Angular SPA
			// ===============================
			services.AddCors(options =>
			{
				var allowedOrigins = Configuration["CORS:AllowedOrigins"] ?? "http://localhost:4200";
				options.AddPolicy("AllowAngularApp", builder =>
				{
					builder.WithOrigins(allowedOrigins.Split(','))
						   .AllowAnyHeader()
						   .AllowAnyMethod()
						   .AllowCredentials();
				});
			});

			// ===============================
			// 🔹 User Services
			// ===============================
			services.AddScoped<IUserRepository, UserRepository>();
			services.AddScoped<IUserService, UserService>();
			services.AddScoped<UserMapper>();
		}

		public virtual void Configure(IApplicationBuilder app, IWebHostEnvironment env)
		{
			// Enable Swagger in all environments (including Production for VM access)
			app.UseSwagger();
			app.UseSwaggerUI(c =>
			{
				c.SwaggerEndpoint("/swagger/v1/swagger.json", "Absantee API V1");
				c.RoutePrefix = "swagger"; // Access via /swagger
			});

			// app.UseHttpsRedirection();

			app.UseRouting();

			// Enable CORS
			app.UseCors("AllowAngularApp");

			// Enable Auth
			app.UseAuthentication();
			app.UseAuthorization();

			// US 3.2.4: Log unauthorized access attempts
			app.UseMiddleware<UnauthorizedAccessLoggingMiddleware>();

			app.UseEndpoints(endpoints =>
			{
				endpoints.MapControllers();
			});
		}
	}
}
