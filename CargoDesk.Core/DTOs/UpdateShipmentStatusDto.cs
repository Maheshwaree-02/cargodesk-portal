using System.ComponentModel.DataAnnotations;

namespace CargoDesk.Core.DTOs;

public class UpdateShipmentStatusDto
{
    [Required(ErrorMessage = "New status is required.")]
    [RegularExpression(@"^(Booked|In Transit|Delivered|Delayed)$", ErrorMessage = "Status must be 'Booked', 'In Transit', 'Delivered', or 'Delayed'.")]
    public string Status { get; set; } = string.Empty;

    [Required(ErrorMessage = "Location is required.")]
    [StringLength(100, ErrorMessage = "Location cannot exceed 100 characters.")]
    public string Location { get; set; } = string.Empty;

    [StringLength(500, ErrorMessage = "Remarks cannot exceed 500 characters.")]
    public string? Remarks { get; set; }
}
