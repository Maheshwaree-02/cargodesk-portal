using CargoDesk.Core.Data;
using CargoDesk.Core.DTOs;
using CargoDesk.Core.Exceptions;
using CargoDesk.Core.Services;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace CargoDesk.Tests;

public class ShipmentServiceTests
{
    private CargoDeskDbContext CreateInMemoryContext()
    {
        var options = new DbContextOptionsBuilder<CargoDeskDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        return new CargoDeskDbContext(options);
    }

    [Fact]
    public async Task CreateShipment_WithValidData_ReturnsShipmentWithGeneratedBookingNumberAndTrackingHistory()
    {
        // Arrange
        using var context = CreateInMemoryContext();
        var service = new ShipmentService(context);

        var dto = new CreateShipmentDto
        {
            CustomerName = "Pacific Traders Inc",
            CustomerEmail = "ops@pacifictraders.com",
            Origin = "Port of Los Angeles",
            Destination = "Port of Tokyo",
            ContainerNumber = "TGHU8765432",
            ContainerType = "40FT",
            EstimatedDeliveryDate = DateTime.UtcNow.AddDays(25),
            Status = "Booked"
        };

        // Act
        var result = await service.CreateShipmentAsync(dto);

        // Assert
        Assert.NotNull(result);
        Assert.True(result.Id > 0);
        Assert.StartsWith($"CARGO-{DateTime.UtcNow.Year}-", result.BookingNumber);
        Assert.Equal("Booked", result.Status);
        Assert.Equal("Pacific Traders Inc", result.CustomerName);
        Assert.Equal("TGHU8765432", result.ContainerNumber);

        // Verify initial TrackingHistory record was created
        Assert.Single(result.TrackingHistories);
        var initialHistory = result.TrackingHistories.First();
        Assert.Equal("Booked", initialHistory.NewStatus);
        Assert.Null(initialHistory.PreviousStatus);
        Assert.Equal("Port of Los Angeles", initialHistory.Location);
    }

    [Fact]
    public async Task CreateShipment_WithActiveDuplicateContainer_ThrowsConflictException()
    {
        // Arrange
        using var context = CreateInMemoryContext();
        var service = new ShipmentService(context);

        var dto1 = new CreateShipmentDto
        {
            CustomerName = "First Shipper",
            CustomerEmail = "first@shipper.com",
            Origin = "Port of Seattle",
            Destination = "Port of Busan",
            ContainerNumber = "MSCU9999999",
            ContainerType = "20FT",
            EstimatedDeliveryDate = DateTime.UtcNow.AddDays(10),
            Status = "Booked"
        };

        await service.CreateShipmentAsync(dto1);

        var dto2 = new CreateShipmentDto
        {
            CustomerName = "Second Shipper",
            CustomerEmail = "second@shipper.com",
            Origin = "Port of Oakland",
            Destination = "Port of Yokohama",
            ContainerNumber = "mscu9999999", // Case-insensitive test
            ContainerType = "20FT",
            EstimatedDeliveryDate = DateTime.UtcNow.AddDays(15),
            Status = "Booked"
        };

        // Act & Assert
        var ex = await Assert.ThrowsAsync<ConflictException>(() => service.CreateShipmentAsync(dto2));
        Assert.Contains("MSCU9999999", ex.Message);
    }

    [Fact]
    public async Task UpdateShipmentStatus_WithValidTransition_UpdatesStatusAndAddsHistory()
    {
        // Arrange
        using var context = CreateInMemoryContext();
        var service = new ShipmentService(context);

        var created = await service.CreateShipmentAsync(new CreateShipmentDto
        {
            CustomerName = "Global Logistics",
            CustomerEmail = "test@globallogistics.com",
            Origin = "Port of Miami",
            Destination = "Port of Santos",
            ContainerNumber = "GLBU1234567",
            ContainerType = "40FT",
            EstimatedDeliveryDate = DateTime.UtcNow.AddDays(12),
            Status = "Booked"
        });

        var updateDto = new UpdateShipmentStatusDto
        {
            Status = "In Transit",
            Location = "Caribbean Sea",
            Remarks = "Vessel departed without delay."
        };

        // Act
        var result = await service.UpdateShipmentStatusAsync(created.Id, updateDto);

        // Assert
        Assert.Equal("In Transit", result.Status);
        Assert.Equal(2, result.TrackingHistories.Count);
        
        var latestHistory = result.TrackingHistories.OrderByDescending(h => h.UpdatedAt).First();
        Assert.Equal("In Transit", latestHistory.NewStatus);
        Assert.Equal("Booked", latestHistory.PreviousStatus);
        Assert.Equal("Caribbean Sea", latestHistory.Location);
        Assert.Equal("Vessel departed without delay.", latestHistory.Remarks);
    }

    [Fact]
    public async Task UpdateShipmentStatus_WithInvalidTransition_ThrowsBusinessRuleException()
    {
        // Arrange
        using var context = CreateInMemoryContext();
        var service = new ShipmentService(context);

        var created = await service.CreateShipmentAsync(new CreateShipmentDto
        {
            CustomerName = "Direct Freight",
            CustomerEmail = "contact@directfreight.com",
            Origin = "Port of Houston",
            Destination = "Port of Antwerp",
            ContainerNumber = "DFRU5555555",
            ContainerType = "20FT",
            EstimatedDeliveryDate = DateTime.UtcNow.AddDays(20),
            Status = "Booked"
        });

        // Act & Assert: Cannot jump directly from Booked to Delivered
        var invalidDto = new UpdateShipmentStatusDto
        {
            Status = "Delivered",
            Location = "Port of Antwerp",
            Remarks = "Direct delivery attempt without transit"
        };

        var ex = await Assert.ThrowsAsync<BusinessRuleException>(() => service.UpdateShipmentStatusAsync(created.Id, invalidDto));
        Assert.Contains("Invalid status transition", ex.Message);
    }

    [Fact]
    public async Task UpdateShipmentStatus_FromDeliveredToAny_ThrowsBusinessRuleException()
    {
        // Arrange
        using var context = CreateInMemoryContext();
        var service = new ShipmentService(context);

        var created = await service.CreateShipmentAsync(new CreateShipmentDto
        {
            CustomerName = "Final Freight",
            CustomerEmail = "final@freight.com",
            Origin = "Port of Genoa",
            Destination = "Port of Alexandria",
            ContainerNumber = "FGLU8888888",
            ContainerType = "20FT",
            EstimatedDeliveryDate = DateTime.UtcNow.AddDays(5),
            Status = "Booked"
        });

        // Booked -> In Transit
        await service.UpdateShipmentStatusAsync(created.Id, new UpdateShipmentStatusDto
        {
            Status = "In Transit",
            Location = "Mediterranean Sea"
        });

        // In Transit -> Delivered
        await service.UpdateShipmentStatusAsync(created.Id, new UpdateShipmentStatusDto
        {
            Status = "Delivered",
            Location = "Port of Alexandria"
        });

        // Try transitioning Delivered -> In Transit
        var ex = await Assert.ThrowsAsync<BusinessRuleException>(() => service.UpdateShipmentStatusAsync(created.Id, new UpdateShipmentStatusDto
        {
            Status = "In Transit",
            Location = "Port of Alexandria"
        }));

        Assert.Contains("terminal state", ex.Message);
    }

    [Fact]
    public async Task GetShipmentByBookingNumber_WithInvalidBookingNumber_ThrowsNotFoundException()
    {
        // Arrange
        using var context = CreateInMemoryContext();
        var service = new ShipmentService(context);

        // Act & Assert
        await Assert.ThrowsAsync<NotFoundException>(() => service.GetShipmentByBookingNumberAsync("INVALID-9999"));
    }

    [Fact]
    public async Task GetDashboardStats_CalculatesRealDbCountsAccurately()
    {
        // Arrange
        using var context = CreateInMemoryContext();
        var service = new ShipmentService(context);

        var s1 = await service.CreateShipmentAsync(new CreateShipmentDto
        {
            CustomerName = "Client 1",
            CustomerEmail = "c1@test.com",
            Origin = "Port A",
            Destination = "Port B",
            ContainerNumber = "AAAA1111111",
            Status = "Booked",
            EstimatedDeliveryDate = DateTime.UtcNow.AddDays(5)
        });

        var s2 = await service.CreateShipmentAsync(new CreateShipmentDto
        {
            CustomerName = "Client 2",
            CustomerEmail = "c2@test.com",
            Origin = "Port C",
            Destination = "Port D",
            ContainerNumber = "BBBB2222222",
            Status = "Booked",
            EstimatedDeliveryDate = DateTime.UtcNow.AddDays(7)
        });

        // Transition s2 to In Transit
        await service.UpdateShipmentStatusAsync(s2.Id, new UpdateShipmentStatusDto
        {
            Status = "In Transit",
            Location = "At Sea"
        });

        // Act
        var stats = await service.GetDashboardStatsAsync();

        // Assert
        Assert.Equal(2, stats.TotalShipments);
        Assert.Equal(1, stats.BookedShipments);
        Assert.Equal(1, stats.InTransitShipments);
        Assert.Equal(0, stats.DeliveredShipments);
        Assert.Equal(2, stats.RecentShipments.Count);
    }
}
