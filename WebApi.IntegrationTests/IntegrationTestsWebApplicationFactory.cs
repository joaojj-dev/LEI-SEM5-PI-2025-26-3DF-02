using System.Data.Common;
using DataModel.Repository;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace WebApi.IntegrationTests;


public class IntegrationTestsWebApplicationFactory<Program>
    : WebApplicationFactory<Program> where Program : class
{

    public IntegrationTestsWebApplicationFactory()
    {
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {

        // based on https://stackoverflow.com/questions/72679169/override-host-configuration-in-integration-testing-using-asp-net-core-6-minimal
        // Create a temporary file-based SQLite DB so that multiple connections
        // (the test host and the test client) can access the same schema.
        var tempDbPath = System.IO.Path.Combine(System.IO.Path.GetTempPath(), $"absantee_integration_{System.Guid.NewGuid():N}.db");

        var configurationValues = new Dictionary<string, string>
        {
            // Ensure the application runs under the Testing environment during integration tests
            { "ASPNETCORE_ENVIRONMENT", "Testing" },
            // Point default connection to the temporary sqlite file
            { "ConnectionStrings:DefaultConnection", $"DataSource={tempDbPath}" }
        };

        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(configurationValues)
            .Build();

        builder
            // This configuration is used during the creation of the application
            // (e.g. BEFORE WebApplication.CreateBuilder(args) is called in Program.cs).
            .UseConfiguration(configuration)
            .ConfigureAppConfiguration(configurationBuilder =>
            {
                // This overrides configuration settings that were added as part 
                // of building the Host (e.g. calling WebApplication.CreateBuilder(args)).
                configurationBuilder.AddInMemoryCollection(configurationValues);
            });


        builder.ConfigureServices(services =>
        {
            var dbContextDescriptor = services.SingleOrDefault(
                d => d.ServiceType ==
                    typeof(DbContextOptions<DataModel.Repository.AbsanteeContext>));

            services.Remove(dbContextDescriptor);

            var dbConnectionDescriptor = services.SingleOrDefault(
                d => d.ServiceType ==
                    typeof(DbConnection));

            services.Remove(dbConnectionDescriptor);

            // Create open SqliteConnection pointing to the temp file so EF will
            // use the same DB across connections.
            services.AddSingleton<DbConnection>(container =>
            {
                var cs = $"Data Source={tempDbPath}";
                var connection = new SqliteConnection(cs);
                connection.Open();

                return connection;
            });

            services.AddDbContext<AbsanteeContext>((container, options) =>
            {
                var connection = container.GetRequiredService<DbConnection>();
                options.UseSqlite(connection);
            });

            // Build a temporary provider to create the database schema right away
            var sp = services.BuildServiceProvider();
            using (var scope = sp.CreateScope())
            {
                var db = scope.ServiceProvider.GetRequiredService<AbsanteeContext>();
                // Ensure database schema is created for the sqlite connection
                db.Database.EnsureCreated();
            }
        });

        // Use a dedicated environment name for integration tests so Program can
        // detect it and configure a test-friendly DB provider if needed.
        builder.UseEnvironment("Testing");
    }
}