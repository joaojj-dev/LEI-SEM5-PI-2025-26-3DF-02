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
        if (request == null)
        {
            return BadRequest(new { Message = "Request body is required" });
        }

        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        if (request.TargetDate == default)
        {
            return BadRequest(new { Message = "TargetDate is required" });
        }

        if (request.TimeLimitSeconds is < 0)
        {
            return BadRequest(new { Message = "TimeLimitSeconds must be zero or positive." });
        }

        if (!IsSupportedAlgorithm(request.Algorithm))
        {
            return BadRequest(new { Message = "Unsupported algorithm. Use auto, optimal, greedy, multi-crane or genetic." });
        }

        try
        {
            var result = await _planningService.ComputePlanningAsync(request);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error computing planning");
            return StatusCode(500, new { Message = "An error occurred while computing the plan", Details = ex.Message });
        }
    }

    [HttpPost("rebalance")]
    [ProducesResponseType(typeof(PlanningResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> RebalanceSchedule([FromBody] PlanningRequest request)
    {
        if (request == null)
        {
            return BadRequest(new { Message = "Request body is required" });
        }

        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        if (request.TargetDate == default)
        {
            return BadRequest(new { Message = "TargetDate is required" });
        }

        try
        {
            var result = await _planningService.RebalanceScheduleAsync(request);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during rebalancing");
            return StatusCode(500, new { Message = "An error occurred during rebalancing", Details = ex.Message });
        }
    }

    [HttpPost("rebalance/confirm")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ConfirmRebalance([FromBody] ConfirmRebalanceRequest request)
    {
        if (request == null)
        {
            return BadRequest(new { Message = "Request body is required" });
        }

        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            await _planningService.ConfirmRebalanceAsync(request);
            return Ok(new { Message = "Rebalance confirmed successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error confirming rebalance");
            return StatusCode(500, new { Message = "An error occurred while confirming rebalance", Details = ex.Message });
        }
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

    [HttpGet("vessels")]
    public async Task<IActionResult> GetVessels([FromQuery] string? date)
    {
        var targetDate = DateTime.UtcNow.Date;
        if (!string.IsNullOrWhiteSpace(date) && !DateTime.TryParse(date, out targetDate))
        {
            return BadRequest(new { Message = "Invalid date format. Use ISO date (YYYY-MM-DD)." });
        }

        var vessels = await _planningService.GetVesselVisitNotificationsForDateAsync(targetDate);
        return Ok(vessels);
    }

    private static bool IsSupportedAlgorithm(string? algorithm)
    {
        if (string.IsNullOrWhiteSpace(algorithm)) return true;

        var normalized = algorithm.Trim().ToLowerInvariant();
        return normalized is "auto" or "optimal" or "greedy" or "multi-crane" or "multicrane" or "genetic";
    }
}
