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

        if (result == null || result.Status == "Failed")
            return BadRequest(result?.Message ?? "Planning computation failed");

        return Ok(result);
    }

    [HttpGet("health")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public IActionResult Health()
    {
        return Ok(new { Status = "Healthy", Service = "Planning API", Timestamp = DateTime.UtcNow });
    }

    [HttpGet("vessels")]
    public async Task<IActionResult> GetVessels()
    {
        var vessels = await _planningService.GetVesselsAsync();
        return Ok(vessels);
    }

    //ANTIGO DAS DOCAS
    /*[HttpGet("docks")]
    public async Task<IActionResult> GetDocks()
    {
        var docks = await _planningService.GetDocksAsync();
        return Ok(docks);
    }*/
    [HttpGet("docks")]
    public async Task<IActionResult> GetDocks()
    {
        var docks = await _planningService.GetDocks();
        return Ok(docks);
    }

    [HttpGet("storage-areas")]
    public async Task<IActionResult> GetStorageAreas()
    {
        var storageAreas = await _planningService.GetStorageAreasAsync();
        return Ok(storageAreas);
    }

    [HttpPost("compare-strategies")]
    [ProducesResponseType(typeof(PlanningResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> CompareStrategies([FromBody] PlanningRequest request)
    {
        // Force comparison mode
        request.CompareStrategies = true;
        request.AllowMultiCrane = true;

        var result = await _planningService.ComputePlanningAsync(request);

        if (result == null || result.Status == "Failed")
            return BadRequest(result?.Message ?? "Strategy comparison failed");

        return Ok(result);
    }
}