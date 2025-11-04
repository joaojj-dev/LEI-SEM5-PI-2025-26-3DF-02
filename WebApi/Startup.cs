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

		protected virtual void ConfigureServices(IServiceCollection services)
		{
			services.AddControllers();

			services
				.AddEndpointsApiExplorer()
				.AddSwaggerGen()
				.AddDbContext<AbsanteeContext>(options =>
				{
					options.UseSqlServer(Configuration["ConnectionString"]);
				});

			// US 3.2.1: Configure JWT Bearer Authentication with Keycloak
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
							Console.WriteLine($"Authentication failed: {context.Exception.Message}");
							return Task.CompletedTask;
						},
						OnTokenValidated = _ =>
						{
							Console.WriteLine("Token validated successfully");
							return Task.CompletedTask;
						}
					};
				});

			services.AddAuthorization();

			// CORS configuration for Angular SPA
			services.AddCors(options =>
			{
				options.AddPolicy("AllowAngularApp", builder =>
				{
					builder.WithOrigins("http://localhost:4200") // Angular dev server
						   .AllowAnyHeader()
						   .AllowAnyMethod()
						   .AllowCredentials();
				});
			});

			// US 3.2.2: Register User services and repositories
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

			app.UseHttpsRedirection();
			
			// Enable CORS
			app.UseCors("AllowAngularApp");
			
			app.UseRouting();
			
			// US 3.2.1: Enable Authentication & Authorization middleware
			app.UseAuthentication(); // Must be before UseAuthorization()
			app.UseAuthorization();
			
			app.UseEndpoints(endpoints =>
			{
				endpoints.MapControllers();
			});
		}
	}
}