namespace CargoDesk.Core.DTOs;

public class ShipmentDetailDto : ShipmentDto
{
    public List<TrackingHistoryDto> TrackingHistories { get; set; } = new();
}
