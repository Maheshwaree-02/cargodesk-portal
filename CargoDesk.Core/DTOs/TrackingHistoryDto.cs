namespace CargoDesk.Core.DTOs;

public class TrackingHistoryDto
{
    public int Id { get; set; }
    public int ShipmentId { get; set; }
    public string? PreviousStatus { get; set; }
    public string NewStatus { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string? Remarks { get; set; }
    public DateTime UpdatedAt { get; set; }
}
