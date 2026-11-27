using System.Reflection;
using CargoDesk.Api.Middleware;
using CargoDesk.Core.Data;
using CargoDesk.Core.Interfaces;
using CargoDesk.Core.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "CargoDesk - Shipment Booking & Tracking Portal API",
        Version = "v1",
        Description = "Enterprise Logistics & NVOCC Shipment Management Web API built with ASP.NET Core & EF Core.",
        Contact = new OpenApiContact
        {
            Name = "CargoDesk Logistics Systems Engineering",
            Email = "support@cargodesk.local"
        }
    });

    var xmlFile = $"{Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
    if (File.Exists(xmlPath))
    {
        c.IncludeXmlComments(xmlPath);
    }
});

// Database configuration
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

// Use SQL Server if configured, fallback gracefully to in-memory or SQLite if running in standalone containerless environment
if (string.IsNullOrWhiteSpace(connectionString) || connectionString.Contains("Memory", StringComparison.OrdinalIgnoreCase))
{
    builder.Services.AddDbContext<CargoDeskDbContext>(options =>
        options.UseInMemoryDatabase("CargoDeskDb"));
}
else
{
    builder.Services.AddDbContext<CargoDeskDbContext>(options =>
    {
        try
        {
            options.UseSqlServer(connectionString, sqlOptions =>
            {
                sqlOptions.EnableRetryOnFailure(
                    maxRetryCount: 3,
                    maxRetryDelay: TimeSpan.FromSeconds(5),
                    errorNumbersToAdd: null);
            });
        }
        catch
        {
            options.UseInMemoryDatabase("CargoDeskDb");
        }
    });
}

// Register Application Services
builder.Services.AddScoped<IShipmentService, ShipmentService>();

// CORS configuration for Angular frontend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularPortal", policy =>
    {
        policy.WithOrigins(
                "http://localhost:4200",
                "http://127.0.0.1:4200",
                "http://localhost:8080",
                "http://localhost:3000")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline
app.UseMiddleware<ExceptionHandlingMiddleware>();

// Enable Swagger UI
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "CargoDesk API v1");
    c.RoutePrefix = "swagger";
});

app.UseCors("AllowAngularPortal");

app.UseAuthorization();

app.MapControllers();

// Apply migrations or ensure created and seed initial test data
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var context = services.GetRequiredService<CargoDeskDbContext>();
    var logger = services.GetRequiredService<ILogger<Program>>();

    try
    {
        if (context.Database.IsRelational())
        {
            await context.Database.MigrateAsync();
        }
        else
        {
            await context.Database.EnsureCreatedAsync();
        }

        await DbInitializer.SeedAsync(services);
    }
    catch (Exception ex)
    {
        logger.LogWarning(ex, "Relational migration skipped or database unavailable; falling back to in-memory ensure created.");
        try
        {
            await context.Database.EnsureCreatedAsync();
            await DbInitializer.SeedAsync(services);
        }
        catch (Exception seedEx)
        {
            logger.LogError(seedEx, "Failed to initialize and seed database.");
        }
    }
}

app.Run();

// For WebApplicationFactory in Integration tests
public partial class Program { }
