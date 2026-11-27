using CargoDesk.Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace CargoDesk.Core.Data;

public class CargoDeskDbContext : DbContext
{
    public CargoDeskDbContext(DbContextOptions<CargoDeskDbContext> options) : base(options)
    {
    }

    public DbSet<Shipment> Shipments => Set<Shipment>();
    public DbSet<TrackingHistory> TrackingHistories => Set<TrackingHistory>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Shipment>(entity =>
        {
            entity.HasIndex(e => e.BookingNumber).IsUnique();
            entity.HasIndex(e => e.ContainerNumber);
            entity.HasIndex(e => e.Status);

            entity.HasMany(e => e.TrackingHistories)
                  .WithOne(t => t.Shipment)
                  .HasForeignKey(t => t.ShipmentId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<TrackingHistory>(entity =>
        {
            entity.HasIndex(t => t.ShipmentId);
            entity.HasIndex(t => t.UpdatedAt);
        });
    }
}
