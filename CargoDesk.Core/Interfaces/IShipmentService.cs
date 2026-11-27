using CargoDesk.Core.DTOs;

namespace CargoDesk.Core.Interfaces;

public interface IShipmentService
{
    Task<IEnumerable<ShipmentDto>> GetAllShipmentsAsync(string? search = null, string? status = null);
    Task<ShipmentDetailDto> GetShipmentByIdAsync(int id);
    Task<ShipmentDetailDto> GetShipmentByBookingNumberAsync(string bookingNumber);
    Task<ShipmentDetailDto> CreateShipmentAsync(CreateShipmentDto dto);
    Task<ShipmentDetailDto> UpdateShipmentAsync(int id, UpdateShipmentDto dto);
    Task DeleteShipmentAsync(int id);
    Task<ShipmentDetailDto> UpdateShipmentStatusAsync(int id, UpdateShipmentStatusDto dto);
    Task<IEnumerable<TrackingHistoryDto>> GetShipmentHistoryAsync(int id);
    Task<DashboardStatsDto> GetDashboardStatsAsync();
}
