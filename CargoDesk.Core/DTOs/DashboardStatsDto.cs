namespace CargoDesk.Core.DTOs;

public class DashboardStatsDto
{
    public int TotalShipments { get; set; }
    public int BookedShipments { get; set; }
    public int InTransitShipments { get; set; }
    public int DeliveredShipments { get; set; }
    public int DelayedShipments { get; set; }
    public List<ShipmentDto> RecentShipments { get; set; } = new();
}
