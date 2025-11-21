using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace DataModel.Repository;

public class AbsanteeContextFactory : IDesignTimeDbContextFactory<AbsanteeContext>
{
    public AbsanteeContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<AbsanteeContext>();
        optionsBuilder.UseNpgsql("Host=localhost;Port=5432;Username=postgres;Password=postgres;Database=absantee_integration_test");

        return new AbsanteeContext(optionsBuilder.Options);
    }
}
