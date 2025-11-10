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
    
    /// <summary>
    /// Computes an operational plan based on the provided request parameters
    /// </summary>
    /// <param name="request">Planning request with date range, resource IDs, staff IDs, and constraints</param>
    /// <returns>A computed planning schedule with assigned tasks</returns>
    /// <response code="200">Returns the computed planning schedule</response>
    /// <response code="400">If the request is invalid</response>
    [HttpPost("compute")]
    [ProducesResponseType(typeof(PlanningResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ComputePlanning([FromBody] PlanningRequest request)
    {
        _logger.LogInformation("Received planning compute request");
        
        if (request == null)
        {
            return BadRequest("Request cannot be null");
        }
        
        if (request.StartDate >= request.EndDate)
        {
            return BadRequest("Start date must be before end date");
        }
        
        var result = await _planningService.ComputePlanningAsync(request);
        
        if (result.Status == "Failed")
        {
            return BadRequest(result);
        }
        
        return Ok(result);
    }
    
    /// <summary>
    /// Health check endpoint for the Planning API
    /// </summary>
    /// <returns>Health status</returns>
    [HttpGet("health")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public IActionResult Health()
    {
        return Ok(new { Status = "Healthy", Service = "Planning API", Timestamp = DateTime.UtcNow });
    }
}
