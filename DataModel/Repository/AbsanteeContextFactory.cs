using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace DataModel.Repository;

public class AbsanteeContextFactory : IDesignTimeDbContextFactory<AbsanteeContext>
{
    public AbsanteeContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<AbsanteeContext>();
        optionsBuilder.UseSqlite("Data Source=AbsanteeDB.sqlite");

        return new AbsanteeContext(optionsBuilder.Options);
    }
}

