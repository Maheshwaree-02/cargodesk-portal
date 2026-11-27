using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CargoDesk.Core.Entities;

[Table("Shipments")]
public class Shipment
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(30)]
    public string BookingNumber { get; set; } = string.Empty;

    [Required]
    [MaxLength(150)]
    public string CustomerName { get; set; } = string.Empty;

    [Required]
    [MaxLength(150)]
    [EmailAddress]
    public string CustomerEmail { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Origin { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Destination { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string ContainerNumber { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string ContainerType { get; set; } = "20FT"; // 20FT or 40FT

    [Required]
    [MaxLength(30)]
    public string Status { get; set; } = "Booked"; // Booked, In Transit, Delivered, Delayed

    [Required]
    public DateTime EstimatedDeliveryDate { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? UpdatedAt { get; set; }

    // Navigation property
    public virtual ICollection<TrackingHistory> TrackingHistories { get; set; } = new List<TrackingHistory>();
}
