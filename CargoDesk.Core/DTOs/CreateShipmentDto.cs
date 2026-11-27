using System.ComponentModel.DataAnnotations;

namespace CargoDesk.Core.DTOs;

public class CreateShipmentDto
{
    [Required(ErrorMessage = "Customer name is required.")]
    [StringLength(150, MinimumLength = 2, ErrorMessage = "Customer name must be between 2 and 150 characters.")]
    public string CustomerName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Customer email is required.")]
    [EmailAddress(ErrorMessage = "Invalid customer email address.")]
    public string CustomerEmail { get; set; } = string.Empty;

    [Required(ErrorMessage = "Origin port / location is required.")]
    [StringLength(100, ErrorMessage = "Origin cannot exceed 100 characters.")]
    public string Origin { get; set; } = string.Empty;

    [Required(ErrorMessage = "Destination port / location is required.")]
    [StringLength(100, ErrorMessage = "Destination cannot exceed 100 characters.")]
    public string Destination { get; set; } = string.Empty;

    [Required(ErrorMessage = "Container number is required.")]
    [RegularExpression(@"^[A-Z]{4}[0-9]{7}$", ErrorMessage = "Container number must follow standard ISO 6346 format (e.g., MSCU1234567).")]
    public string ContainerNumber { get; set; } = string.Empty;

    [Required(ErrorMessage = "Container type is required.")]
    [RegularExpression(@"^(20FT|40FT)$", ErrorMessage = "Container type must be '20FT' or '40FT'.")]
    public string ContainerType { get; set; } = "20FT";

    [Required(ErrorMessage = "Estimated delivery date is required.")]
    public DateTime EstimatedDeliveryDate { get; set; }

    [RegularExpression(@"^(Booked|In Transit|Delivered|Delayed)$", ErrorMessage = "Initial status must be Booked, In Transit, Delivered, or Delayed.")]
    public string Status { get; set; } = "Booked";
}
