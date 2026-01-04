using System;
using System.Net.Http;
using DataModel.Repository;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using WebApi.IntegrationTests.Helpers;
using WebApi.Services.OperationPlans;

namespace WebApi.IntegrationTests;

public class IntegrationTestsWebApplicationFactory<Program>
    : WebApplicationFactory<Program> where Program : class
{
    private static bool _databaseInitialized;
    private static readonly object _dbInitLock = new();

    public void ResetDatabase()
    {
        using var scope = Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AbsanteeContext>();
        Utilities.ReinitializeDbForTests(db);
        var store = scope.ServiceProvider.GetService<OperationPlanStore>();
        store?.Clear();
    }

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
                                 // Único fallback local para evitar depender de IPs específicos da rede DEI.
                                 ?? "Host=localhost;Port=5432;Username=postgres;Password=postgres;Database=absantee_integration_test";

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

        builder.ConfigureTestServices(services =>
        {
            services.AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = TestAuthHandler.AuthenticationScheme;
                options.DefaultChallengeScheme = TestAuthHandler.AuthenticationScheme;
            }).AddScheme<AuthenticationSchemeOptions, TestAuthHandler>(TestAuthHandler.AuthenticationScheme, _ => { });

            services.AddAuthorization(options =>
            {
                var policy = new AuthorizationPolicyBuilder(TestAuthHandler.AuthenticationScheme)
                    .RequireAuthenticatedUser()
                    .Build();

                options.DefaultPolicy = policy;
                options.FallbackPolicy = policy;
            });

            // Garantir base limpa antes de criar o primeiro cliente de teste
            using var scope = services.BuildServiceProvider().CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AbsanteeContext>();
            Utilities.ReinitializeDbForTests(db);
            var store = scope.ServiceProvider.GetService<OperationPlanStore>();
            store?.Clear();
        });

        builder.UseEnvironment("Testing");
    }

    protected override void ConfigureClient(HttpClient client)
    {
        ResetDatabase();
        base.ConfigureClient(client);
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

            // Recria a BD de teste para garantir schema correto e evitar lixo entre runs
            db.Database.EnsureDeleted();
            db.Database.Migrate();

            // Garantir dados base para testes (docks, vessels, reps, etc.)
            Utilities.ReinitializeDbForTests(db);

            _databaseInitialized = true;
        }
    }
}
