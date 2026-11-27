using CargoDesk.Core.Data;
using CargoDesk.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace CargoDesk.Core.Data;

public static class DbInitializer
{
    public static async Task SeedAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<CargoDeskDbContext>();
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<CargoDeskDbContext>>();

        try
        {
            if (await context.Shipments.AnyAsync())
            {
                return; // DB already seeded
            }

            var now = DateTime.UtcNow;

            var shipments = new List<Shipment>
            {
                new Shipment
                {
                    BookingNumber = "CARGO-2026-0001",
                    CustomerName = "Apex Maritime Logistics Ltd",
                    CustomerEmail = "ops@apexmaritime.com",
                    Origin = "Port of Singapore (SGSIN)",
                    Destination = "Port of Rotterdam (NLRTM)",
                    ContainerNumber = "MSCU4589201",
                    ContainerType = "40FT",
                    Status = "In Transit",
                    EstimatedDeliveryDate = now.AddDays(14),
                    CreatedAt = now.AddDays(-6),
                    UpdatedAt = now.AddDays(-2),
                    TrackingHistories = new List<TrackingHistory>
                    {
                        new TrackingHistory
                        {
                            PreviousStatus = null,
                            NewStatus = "Booked",
                            Location = "Port of Singapore (SGSIN)",
                            Remarks = "Shipment booking confirmed and container scheduled.",
                            UpdatedAt = now.AddDays(-6)
                        },
                        new TrackingHistory
                        {
                            PreviousStatus = "Booked",
                            NewStatus = "In Transit",
                            Location = "Strait of Malacca",
                            Remarks = "Vessel MV Northern Star departed berth.",
                            UpdatedAt = now.AddDays(-2)
                        }
                    }
                },
                new Shipment
                {
                    BookingNumber = "CARGO-2026-0002",
                    CustomerName = "Nordic Global Freight Corp",
                    CustomerEmail = "dispatch@nordicfreight.eu",
                    Origin = "Port of Hamburg (DEHAM)",
                    Destination = "Port of New York / New Jersey (USNYC)",
                    ContainerNumber = "MAEU7821943",
                    ContainerType = "20FT",
                    Status = "Delivered",
                    EstimatedDeliveryDate = now.AddDays(-1),
                    CreatedAt = now.AddDays(-18),
                    UpdatedAt = now.AddDays(-1),
                    TrackingHistories = new List<TrackingHistory>
                    {
                        new TrackingHistory
                        {
                            PreviousStatus = null,
                            NewStatus = "Booked",
                            Location = "Port of Hamburg (DEHAM)",
                            Remarks = "Booking received and customs pre-clearance initiated.",
                            UpdatedAt = now.AddDays(-18)
                        },
                        new TrackingHistory
                        {
                            PreviousStatus = "Booked",
                            NewStatus = "In Transit",
                            Location = "North Atlantic Ocean",
                            Remarks = "Loaded aboard Atlantic Companion vessel.",
                            UpdatedAt = now.AddDays(-12)
                        },
                        new TrackingHistory
                        {
                            PreviousStatus = "In Transit",
                            NewStatus = "Delivered",
                            Location = "Port of New York / New Jersey (USNYC)",
                            Remarks = "Consignee picked up full container load at Terminal B.",
                            UpdatedAt = now.AddDays(-1)
                        }
                    }
                },
                new Shipment
                {
                    BookingNumber = "CARGO-2026-0003",
                    CustomerName = "Pacific Trade Winds International",
                    CustomerEmail = "import@pacificwinds.com",
                    Origin = "Port of Shanghai (CNSHA)",
                    Destination = "Port of Los Angeles (USLAX)",
                    ContainerNumber = "CMAU9301824",
                    ContainerType = "40FT",
                    Status = "Delayed",
                    EstimatedDeliveryDate = now.AddDays(7),
                    CreatedAt = now.AddDays(-9),
                    UpdatedAt = now.AddDays(-1),
                    TrackingHistories = new List<TrackingHistory>
                    {
                        new TrackingHistory
                        {
                            PreviousStatus = null,
                            NewStatus = "Booked",
                            Location = "Port of Shanghai (CNSHA)",
                            Remarks = "Container gate-in completed at Yangshan Deep-Water Port.",
                            UpdatedAt = now.AddDays(-9)
                        },
                        new TrackingHistory
                        {
                            PreviousStatus = "Booked",
                            NewStatus = "In Transit",
                            Location = "East China Sea",
                            Remarks = "Underway to US West Coast.",
                            UpdatedAt = now.AddDays(-5)
                        },
                        new TrackingHistory
                        {
                            PreviousStatus = "In Transit",
                            NewStatus = "Delayed",
                            Location = "Mid Pacific Ocean",
                            Remarks = "Severe typhoon weather diversion route. ETA extended by 4 days.",
                            UpdatedAt = now.AddDays(-1)
                        }
                    }
                },
                new Shipment
                {
                    BookingNumber = "CARGO-2026-0004",
                    CustomerName = "Trans-Atlantic Cargo Partners",
                    CustomerEmail = "logistics@transatlantic.co.uk",
                    Origin = "Port of Southampton (GBSOU)",
                    Destination = "Port of Dubai (AEDXB)",
                    ContainerNumber = "COSU6129845",
                    ContainerType = "20FT",
                    Status = "Booked",
                    EstimatedDeliveryDate = now.AddDays(20),
                    CreatedAt = now.AddHours(-10),
                    UpdatedAt = null,
                    TrackingHistories = new List<TrackingHistory>
                    {
                        new TrackingHistory
                        {
                            PreviousStatus = null,
                            NewStatus = "Booked",
                            Location = "Port of Southampton (GBSOU)",
                            Remarks = "Booking confirmed. Container positioned for loading at container yard.",
                            UpdatedAt = now.AddHours(-10)
                        }
                    }
                }
            };

            await context.Shipments.AddRangeAsync(shipments);
            await context.SaveChangesAsync();
            logger.LogInformation("Database seeded successfully with {Count} initial shipments.", shipments.Count);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error occurred while seeding the database.");
            throw;
        }
    }
}
