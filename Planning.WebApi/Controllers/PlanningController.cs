using Microsoft.AspNetCore.Mvc;
using Planning.WebApi.Models;
using Planning.WebApi.Services;

namespace Planning.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PlanningController : ControllerBase
{
    private readonly IPlanningService _planningService;
    private readonly ILogger<PlanningController> _logger;

    public PlanningController(
        IPlanningService planningService,
        ILogger<PlanningController> logger)
    {
        _planningService = planningService;
        _logger = logger;
    }

    [HttpPost("compute")]
    [ProducesResponseType(typeof(PlanningResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ComputePlanning([FromBody] PlanningRequest request)
    {
        var result = await _planningService.ComputePlanningAsync(request);

        if (result == null)
            return BadRequest(new { Message = "Planning computation failed" });

        return Ok(result);
    }

    [HttpGet("health")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public IActionResult Health()
    {
        return Ok(new { Status = "Healthy", Service = "Planning API", Timestamp = DateTime.UtcNow });
    }

    [HttpGet("docks")]
    public async Task<IActionResult> GetDocks()
    {
        var docks = await _planningService.GetDocksAsync();
        return Ok(docks);
    }

    [HttpGet("storage-areas")]
    public async Task<IActionResult> GetStorageAreas()
    {
        var storageAreas = await _planningService.GetStorageAreasAsync();
        return Ok(storageAreas);
    }

    [HttpGet("cranes")]
    public async Task<IActionResult> GetCranes()
    {
        var cranes = await _planningService.GetCranesAsync();
        return Ok(cranes);
    }

    [HttpGet("staff")]
    public async Task<IActionResult> GetStaff()
    {
        var staff = await _planningService.GetStaffAsync();
        return Ok(staff);
    }
}