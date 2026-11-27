using CargoDesk.Core.Data;
using CargoDesk.Core.DTOs;
using CargoDesk.Core.Entities;
using CargoDesk.Core.Exceptions;
using CargoDesk.Core.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CargoDesk.Core.Services;

public class ShipmentService : IShipmentService
{
    private readonly CargoDeskDbContext _context;

    public ShipmentService(CargoDeskDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<ShipmentDto>> GetAllShipmentsAsync(string? search = null, string? status = null)
    {
        var query = _context.Shipments.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var searchClean = search.Trim();
            query = query.Where(s => s.BookingNumber.Contains(searchClean) ||
                                     s.CustomerName.Contains(searchClean) ||
                                     s.ContainerNumber.Contains(searchClean));
        }

        if (!string.IsNullOrWhiteSpace(status) && !status.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            query = query.Where(s => s.Status == status);
        }

        return await query
            .OrderByDescending(s => s.CreatedAt)
            .Select(s => new ShipmentDto
            {
                Id = s.Id,
                BookingNumber = s.BookingNumber,
                CustomerName = s.CustomerName,
                CustomerEmail = s.CustomerEmail,
                Origin = s.Origin,
                Destination = s.Destination,
                ContainerNumber = s.ContainerNumber,
                ContainerType = s.ContainerType,
                Status = s.Status,
                EstimatedDeliveryDate = s.EstimatedDeliveryDate,
                CreatedAt = s.CreatedAt,
                UpdatedAt = s.UpdatedAt,
                HistoryCount = s.TrackingHistories.Count
            })
            .ToListAsync();
    }

    public async Task<ShipmentDetailDto> GetShipmentByIdAsync(int id)
    {
        var shipment = await _context.Shipments
            .Include(s => s.TrackingHistories)
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.Id == id);

        if (shipment == null)
        {
            throw new NotFoundException($"Shipment with ID '{id}' was not found.");
        }

        return MapToDetailDto(shipment);
    }

    public async Task<ShipmentDetailDto> GetShipmentByBookingNumberAsync(string bookingNumber)
    {
        if (string.IsNullOrWhiteSpace(bookingNumber))
        {
            throw new AppException("Booking number is required.");
        }

        var cleanBooking = bookingNumber.Trim().ToUpperInvariant();
        var shipment = await _context.Shipments
            .Include(s => s.TrackingHistories)
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.BookingNumber == cleanBooking);

        if (shipment == null)
        {
            throw new NotFoundException($"Shipment with booking number '{cleanBooking}' was not found.");
        }

        return MapToDetailDto(shipment);
    }

    public async Task<ShipmentDetailDto> CreateShipmentAsync(CreateShipmentDto dto)
    {
        // 1. Business Logic Check: Container collision check on active shipments
        var normalizedContainer = dto.ContainerNumber.Trim().ToUpperInvariant();
        var activeShipmentWithContainer = await _context.Shipments
            .AnyAsync(s => s.ContainerNumber == normalizedContainer && s.Status != "Delivered");

        if (activeShipmentWithContainer)
        {
            throw new ConflictException($"Container '{normalizedContainer}' is currently assigned to another active (undelivered) shipment.");
        }

        // 2. Generate Unique Booking Number: Format CARGO-{YEAR}-{SEQ:0000}
        var currentYear = DateTime.UtcNow.Year;
        var prefix = $"CARGO-{currentYear}-";
        
        var countThisYear = await _context.Shipments
            .CountAsync(s => s.BookingNumber.StartsWith(prefix));

        var nextSeq = countThisYear + 1;
        var bookingNumber = $"{prefix}{nextSeq:D4}";

        // Verify collision safety (in case sequences have gaps)
        while (await _context.Shipments.AnyAsync(s => s.BookingNumber == bookingNumber))
        {
            nextSeq++;
            bookingNumber = $"{prefix}{nextSeq:D4}";
        }

        var shipment = new Shipment
        {
            BookingNumber = bookingNumber,
            CustomerName = dto.CustomerName.Trim(),
            CustomerEmail = dto.CustomerEmail.Trim().ToLowerInvariant(),
            Origin = dto.Origin.Trim(),
            Destination = dto.Destination.Trim(),
            ContainerNumber = normalizedContainer,
            ContainerType = dto.ContainerType,
            Status = string.IsNullOrWhiteSpace(dto.Status) ? "Booked" : dto.Status,
            EstimatedDeliveryDate = dto.EstimatedDeliveryDate,
            CreatedAt = DateTime.UtcNow
        };

        // 3. Initial tracking history entry
        var initialHistory = new TrackingHistory
        {
            PreviousStatus = null,
            NewStatus = shipment.Status,
            Location = shipment.Origin,
            Remarks = $"Booking created and shipment registered with container {shipment.ContainerNumber}.",
            UpdatedAt = DateTime.UtcNow
        };

        shipment.TrackingHistories.Add(initialHistory);

        _context.Shipments.Add(shipment);
        await _context.SaveChangesAsync();

        return MapToDetailDto(shipment);
    }

    public async Task<ShipmentDetailDto> UpdateShipmentAsync(int id, UpdateShipmentDto dto)
    {
        var shipment = await _context.Shipments
            .Include(s => s.TrackingHistories)
            .FirstOrDefaultAsync(s => s.Id == id);

        if (shipment == null)
        {
            throw new NotFoundException($"Shipment with ID '{id}' was not found.");
        }

        if (shipment.Status == "Delivered")
        {
            throw new BusinessRuleException("Cannot modify details of an already delivered shipment.");
        }

        var normalizedContainer = dto.ContainerNumber.Trim().ToUpperInvariant();
        if (!string.Equals(shipment.ContainerNumber, normalizedContainer, StringComparison.OrdinalIgnoreCase))
        {
            var containerInUse = await _context.Shipments
                .AnyAsync(s => s.Id != id && s.ContainerNumber == normalizedContainer && s.Status != "Delivered");

            if (containerInUse)
            {
                throw new ConflictException($"Container '{normalizedContainer}' is currently assigned to another active shipment.");
            }
        }

        shipment.CustomerName = dto.CustomerName.Trim();
        shipment.CustomerEmail = dto.CustomerEmail.Trim().ToLowerInvariant();
        shipment.Origin = dto.Origin.Trim();
        shipment.Destination = dto.Destination.Trim();
        shipment.ContainerNumber = normalizedContainer;
        shipment.ContainerType = dto.ContainerType;
        shipment.EstimatedDeliveryDate = dto.EstimatedDeliveryDate;
        shipment.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return MapToDetailDto(shipment);
    }

    public async Task DeleteShipmentAsync(int id)
    {
        var shipment = await _context.Shipments.FindAsync(id);
        if (shipment == null)
        {
            throw new NotFoundException($"Shipment with ID '{id}' was not found.");
        }

        _context.Shipments.Remove(shipment);
        await _context.SaveChangesAsync();
    }

    public async Task<ShipmentDetailDto> UpdateShipmentStatusAsync(int id, UpdateShipmentStatusDto dto)
    {
        var shipment = await _context.Shipments
            .Include(s => s.TrackingHistories)
            .FirstOrDefaultAsync(s => s.Id == id);

        if (shipment == null)
        {
            throw new NotFoundException($"Shipment with ID '{id}' was not found.");
        }

        var currentStatus = shipment.Status;
        var targetStatus = dto.Status.Trim();

        if (string.Equals(currentStatus, targetStatus, StringComparison.OrdinalIgnoreCase))
        {
            throw new BusinessRuleException($"Shipment is already in '{currentStatus}' status.");
        }

        // Validate state transitions
        ValidateStatusTransition(currentStatus, targetStatus);

        // Record tracking history
        var history = new TrackingHistory
        {
            ShipmentId = shipment.Id,
            PreviousStatus = currentStatus,
            NewStatus = targetStatus,
            Location = dto.Location.Trim(),
            Remarks = string.IsNullOrWhiteSpace(dto.Remarks) 
                ? $"Status changed from {currentStatus} to {targetStatus}." 
                : dto.Remarks.Trim(),
            UpdatedAt = DateTime.UtcNow
        };

        shipment.Status = targetStatus;
        shipment.UpdatedAt = DateTime.UtcNow;
        shipment.TrackingHistories.Add(history);

        await _context.SaveChangesAsync();
        return MapToDetailDto(shipment);
    }

    public async Task<IEnumerable<TrackingHistoryDto>> GetShipmentHistoryAsync(int id)
    {
        var shipmentExists = await _context.Shipments.AnyAsync(s => s.Id == id);
        if (!shipmentExists)
        {
            throw new NotFoundException($"Shipment with ID '{id}' was not found.");
        }

        return await _context.TrackingHistories
            .AsNoTracking()
            .Where(t => t.ShipmentId == id)
            .OrderByDescending(t => t.UpdatedAt)
            .Select(t => new TrackingHistoryDto
            {
                Id = t.Id,
                ShipmentId = t.ShipmentId,
                PreviousStatus = t.PreviousStatus,
                NewStatus = t.NewStatus,
                Location = t.Location,
                Remarks = t.Remarks,
                UpdatedAt = t.UpdatedAt
            })
            .ToListAsync();
    }

    public async Task<DashboardStatsDto> GetDashboardStatsAsync()
    {
        var shipments = await _context.Shipments.AsNoTracking().ToListAsync();

        var stats = new DashboardStatsDto
        {
            TotalShipments = shipments.Count,
            BookedShipments = shipments.Count(s => s.Status == "Booked"),
            InTransitShipments = shipments.Count(s => s.Status == "In Transit"),
            DeliveredShipments = shipments.Count(s => s.Status == "Delivered"),
            DelayedShipments = shipments.Count(s => s.Status == "Delayed"),
            RecentShipments = shipments
                .OrderByDescending(s => s.CreatedAt)
                .Take(5)
                .Select(s => new ShipmentDto
                {
                    Id = s.Id,
                    BookingNumber = s.BookingNumber,
                    CustomerName = s.CustomerName,
                    CustomerEmail = s.CustomerEmail,
                    Origin = s.Origin,
                    Destination = s.Destination,
                    ContainerNumber = s.ContainerNumber,
                    ContainerType = s.ContainerType,
                    Status = s.Status,
                    EstimatedDeliveryDate = s.EstimatedDeliveryDate,
                    CreatedAt = s.CreatedAt,
                    UpdatedAt = s.UpdatedAt
                })
                .ToList()
        };

        return stats;
    }

    private static void ValidateStatusTransition(string from, string to)
    {
        // Allowed state transitions:
        // Booked -> In Transit, Delayed
        // In Transit -> Delivered, Delayed
        // Delayed -> In Transit, Delivered
        // Delivered -> (Final, no transitions permitted)
        if (from == "Delivered")
        {
            throw new BusinessRuleException("Delivered shipments have reached their final terminal state and cannot transition to another status.");
        }

        var valid = (from, to) switch
        {
            ("Booked", "In Transit") => true,
            ("Booked", "Delayed") => true,
            ("In Transit", "Delivered") => true,
            ("In Transit", "Delayed") => true,
            ("Delayed", "In Transit") => true,
            ("Delayed", "Delivered") => true,
            _ => false
        };

        if (!valid)
        {
            throw new BusinessRuleException($"Invalid status transition from '{from}' to '{to}'. Allowed transitions: Booked -> In Transit/Delayed; In Transit -> Delivered/Delayed; Delayed -> In Transit/Delivered.");
        }
    }

    private static ShipmentDetailDto MapToDetailDto(Shipment shipment)
    {
        return new ShipmentDetailDto
        {
            Id = shipment.Id,
            BookingNumber = shipment.BookingNumber,
            CustomerName = shipment.CustomerName,
            CustomerEmail = shipment.CustomerEmail,
            Origin = shipment.Origin,
            Destination = shipment.Destination,
            ContainerNumber = shipment.ContainerNumber,
            ContainerType = shipment.ContainerType,
            Status = shipment.Status,
            EstimatedDeliveryDate = shipment.EstimatedDeliveryDate,
            CreatedAt = shipment.CreatedAt,
            UpdatedAt = shipment.UpdatedAt,
            HistoryCount = shipment.TrackingHistories?.Count ?? 0,
            TrackingHistories = (shipment.TrackingHistories ?? new List<TrackingHistory>())
                .OrderByDescending(t => t.UpdatedAt)
                .Select(t => new TrackingHistoryDto
                {
                    Id = t.Id,
                    ShipmentId = t.ShipmentId,
                    PreviousStatus = t.PreviousStatus,
                    NewStatus = t.NewStatus,
                    Location = t.Location,
                    Remarks = t.Remarks,
                    UpdatedAt = t.UpdatedAt
                })
                .ToList()
        };
    }
}
