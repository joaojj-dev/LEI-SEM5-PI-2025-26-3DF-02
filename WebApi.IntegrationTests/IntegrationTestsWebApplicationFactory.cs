using System;
using DataModel.Repository;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace WebApi.IntegrationTests;

public class IntegrationTestsWebApplicationFactory<Program>
    : WebApplicationFactory<Program> where Program : class
{
    private static bool _databaseInitialized;
    private static readonly object _dbInitLock = new();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        // Usa a mesma connection string da API, permitindo override por variavel de ambiente ConnectionStrings__DefaultConnection.
        builder.ConfigureAppConfiguration((context, configurationBuilder) =>
        {
            configurationBuilder.AddJsonFile("appsettings.json", optional: false, reloadOnChange: false);
            configurationBuilder.AddJsonFile($"appsettings.{context.HostingEnvironment.EnvironmentName}.json", optional: true, reloadOnChange: false);
            configurationBuilder.AddEnvironmentVariables();
        });

        builder.ConfigureServices((context, services) =>
        {
            var configuration = context.Configuration;

            var connectionString = configuration.GetConnectionString("DefaultConnection")
                                 ?? Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection")
                                 ?? "Host=10.9.10.31;Port=5432;Username=postgres;Password=postgres;Database=absantee_integration_test";

            var dbContextDescriptor = services.SingleOrDefault(
                d => d.ServiceType == typeof(DbContextOptions<AbsanteeContext>));

            if (dbContextDescriptor != null)
            {
                services.Remove(dbContextDescriptor);
            }

            services.AddDbContext<AbsanteeContext>(options =>
            {
                options.UseNpgsql(connectionString);
            });

            EnsureDatabaseReady(services);
        });

        builder.UseEnvironment("Testing");
    }

    /// <summary>
    /// Garante que a base de dados existe e que as migrations estao aplicadas antes de correr os testes.
    /// </summary>
    private static void EnsureDatabaseReady(IServiceCollection services)
    {
        if (_databaseInitialized)
            return;

        lock (_dbInitLock)
        {
            if (_databaseInitialized)
                return;

            var serviceProvider = services.BuildServiceProvider();
            using var scope = serviceProvider.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AbsanteeContext>();

            // Ajusta timeout para lancamento do Postgres em CI
            db.Database.SetCommandTimeout(TimeSpan.FromSeconds(60));
            db.Database.Migrate();

            _databaseInitialized = true;
        }
    }
}
