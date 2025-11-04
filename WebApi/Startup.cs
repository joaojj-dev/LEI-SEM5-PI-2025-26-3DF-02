using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using DataModel.Repository;
using Domain.IRepository;
using Application.Services.User;
using Application.Mappers;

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
				options.UseSqlite(Configuration.GetConnectionString("AbsanteeDatabase"));
			});

			// ===============================
			// 🔹 JWT Bearer Authentication (Keycloak)
			// ===============================
			services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
				.AddJwtBearer(options =>
				{
					options.Authority = Configuration["Keycloak:Authority"];
					options.Audience = Configuration["Keycloak:Audience"];
					options.RequireHttpsMetadata = Configuration.GetValue<bool>("Keycloak:RequireHttpsMetadata");

					options.TokenValidationParameters = new TokenValidationParameters
					{
						ValidateIssuer = true,
						ValidateAudience = true,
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

			services.AddAuthorization();

			// ===============================
			// 🔹 CORS for Angular SPA
			// ===============================
			services.AddCors(options =>
			{
				options.AddPolicy("AllowAngularApp", builder =>
				{
					builder.WithOrigins("http://localhost:4200")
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
			if (env.IsDevelopment())
			{
				app.UseSwagger();
				app.UseSwaggerUI();
			}
			
			// app.UseHttpsRedirection();

			app.UseRouting();

			// Enable CORS
			app.UseCors("AllowAngularApp");

			// Enable Auth
			app.UseAuthentication();
			app.UseAuthorization();

			app.UseEndpoints(endpoints =>
			{
				endpoints.MapControllers();
			});
		}
	}
}
