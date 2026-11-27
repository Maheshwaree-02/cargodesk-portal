using CargoDesk.Core.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace CargoDesk.Core.Data;

public class CargoDeskDbContextFactory : IDesignTimeDbContextFactory<CargoDeskDbContext>
{
    public CargoDeskDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<CargoDeskDbContext>();
        
        // Design-time connection string targeting SQL Server for migration generation
        var connectionString = "Server=localhost,1433;Database=CargoDeskDb;User Id=sa;Password=Your_password123;TrustServerCertificate=True;Encrypt=False;";
        optionsBuilder.UseSqlServer(connectionString);

        return new CargoDeskDbContext(optionsBuilder.Options);
    }
}
