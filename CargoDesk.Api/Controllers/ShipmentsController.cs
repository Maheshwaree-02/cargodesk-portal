using CargoDesk.Core.DTOs;
using CargoDesk.Core.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace CargoDesk.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ShipmentsController : ControllerBase
{
    private readonly IShipmentService _shipmentService;

    public ShipmentsController(IShipmentService shipmentService)
    {
        _shipmentService = shipmentService;
    }

    /// <summary>
    /// Get all shipments with optional search query and status filter
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<ShipmentDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<ShipmentDto>>> GetAll([FromQuery] string? search, [FromQuery] string? status)
    {
        var shipments = await _shipmentService.GetAllShipmentsAsync(search, status);
        return Ok(shipments);
    }

    /// <summary>
    /// Get shipment details by primary key ID
    /// </summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(ShipmentDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ShipmentDetailDto>> GetById(int id)
    {
        var shipment = await _shipmentService.GetShipmentByIdAsync(id);
        return Ok(shipment);
    }

    /// <summary>
    /// Public tracking endpoint to lookup shipment by booking number
    /// </summary>
    [HttpGet("track/{bookingNumber}")]
    [ProducesResponseType(typeof(ShipmentDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ShipmentDetailDto>> Track(string bookingNumber)
    {
        var shipment = await _shipmentService.GetShipmentByBookingNumberAsync(bookingNumber);
        return Ok(shipment);
    }

    /// <summary>
    /// Register a new shipment
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(ShipmentDetailDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ShipmentDetailDto>> Create([FromBody] CreateShipmentDto dto)
    {
        var created = await _shipmentService.CreateShipmentAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    /// <summary>
    /// Update existing shipment details
    /// </summary>
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(ShipmentDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ShipmentDetailDto>> Update(int id, [FromBody] UpdateShipmentDto dto)
    {
        var updated = await _shipmentService.UpdateShipmentAsync(id, dto);
        return Ok(updated);
    }

    /// <summary>
    /// Update shipment status with location and audit remarks
    /// </summary>
    [HttpPut("{id:int}/status")]
    [ProducesResponseType(typeof(ShipmentDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ShipmentDetailDto>> UpdateStatus(int id, [FromBody] UpdateShipmentStatusDto dto)
    {
        var updated = await _shipmentService.UpdateShipmentStatusAsync(id, dto);
        return Ok(updated);
    }

    /// <summary>
    /// Get chronological tracking history of a shipment
    /// </summary>
    [HttpGet("{id:int}/history")]
    [ProducesResponseType(typeof(IEnumerable<TrackingHistoryDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<IEnumerable<TrackingHistoryDto>>> GetHistory(int id)
    {
        var history = await _shipmentService.GetShipmentHistoryAsync(id);
        return Ok(history);
    }

    /// <summary>
    /// Delete a shipment and its tracking history
    /// </summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(int id)
    {
        await _shipmentService.DeleteShipmentAsync(id);
        return NoContent();
    }
}
