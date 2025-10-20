using Microsoft.EntityFrameworkCore;
using DataModel.Repository;
using Domain.IRepository;
using Domain.Factory;
using Application.Services.Qualification;

namespace Domain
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

			// Register Qualification dependencies
			services.AddScoped<Domain.IRepository.IQualificationRepository, DataModel.Repository.QualificationRepository>();
			services.AddScoped<Domain.Factory.IQualificationFactory, Domain.Factory.QualificationFactory>();
			services.AddScoped<Application.Services.Qualification.IQualificationService, Application.Services.Qualification.QualificationService>();
		}

		public virtual void Configure(IApplicationBuilder app, IWebHostEnvironment env)
		{
			if (env.IsDevelopment())
			{
				app.UseSwagger();
				app.UseSwaggerUI();
			}

			app.UseHttpsRedirection();
			app.UseRouting();
			app.UseAuthorization();
			app.UseEndpoints(endpoints =>
			{
				endpoints.MapControllers();
			});
		}
	}
}