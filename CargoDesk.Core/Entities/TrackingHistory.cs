using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CargoDesk.Core.Entities;

[Table("TrackingHistories")]
public class TrackingHistory
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int ShipmentId { get; set; }

    [ForeignKey(nameof(ShipmentId))]
    public virtual Shipment? Shipment { get; set; }

    [MaxLength(30)]
    public string? PreviousStatus { get; set; }

    [Required]
    [MaxLength(30)]
    public string NewStatus { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Location { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? Remarks { get; set; }

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
