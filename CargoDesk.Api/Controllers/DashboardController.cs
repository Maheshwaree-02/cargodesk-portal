using CargoDesk.Core.DTOs;
using CargoDesk.Core.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace CargoDesk.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly IShipmentService _shipmentService;

    public DashboardController(IShipmentService shipmentService)
    {
        _shipmentService = shipmentService;
    }

    /// <summary>
    /// Get aggregated metrics for the dashboard
    /// </summary>
    [HttpGet("stats")]
    [ProducesResponseType(typeof(DashboardStatsDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<DashboardStatsDto>> GetStats()
    {
        var stats = await _shipmentService.GetDashboardStatsAsync();
        return Ok(stats);
    }
}
