using Application.Services;
using Application.DTO.Vessel;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

/// <summary>
/// US 3.2.4: Vessel management with RBAC
/// </summary>
[ApiController]
[Route("api/vessels")]
[Authorize] // Require authentication for all endpoints
public class VesselController : ControllerBase
{
    private readonly IVesselService _vesselService;
    private readonly ILogger<VesselController> _logger;

    public VesselController(IVesselService vesselService, ILogger<VesselController> logger)
    {
        _vesselService = vesselService;
        _logger = logger;
    }

    /// <summary>
    /// Get all vessels - Accessible by all authenticated users
    /// </summary>
    [HttpGet]
    [Authorize(Policy = "AllRoles")]
    public async Task<IActionResult> GetAll()
    {
        var vessels = await _vesselService.GetAllVessels();
        return Ok(vessels);
    }

    /// <summary>
    /// Get vessel by ID - Accessible by all authenticated users
    /// </summary>
    [HttpGet("{id}")]
    [Authorize(Policy = "AllRoles")]
    public async Task<IActionResult> GetById(int id)
    {
        var vessel = await _vesselService.GetVesselById(id);
        return vessel != null ? Ok(vessel) : NotFound();
    }

    /// <summary>
    /// Create vessel - Port Authority Officer or Admin
    /// </summary>
    [HttpPost]
    [Authorize(Policy = "PortAuthorityOrAdmin")]
    public async Task<IActionResult> Create([FromBody] CreateVesselDto dto)
    {
        _logger.LogInformation("Creating new vessel");

        var errors = new List<string>();
        var vessel = await _vesselService.CreateVessel(dto, errors);
        if (vessel == null)
            return BadRequest(errors);
        return CreatedAtAction(nameof(GetById), new { id = vessel.Id }, vessel);
    }

    /// <summary>
    /// Update vessel - Port Authority Officer or Admin
    /// </summary>
    [HttpPut("{id}")]
    [Authorize(Policy = "PortAuthorityOrAdmin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateVesselDto dto)
    {
        _logger.LogInformation("Updating vessel {VesselId}", id);

        var errors = new List<string>();
        var success = await _vesselService.UpdateVessel(id, dto, errors);
        if (!success)
            return BadRequest(errors);
        return NoContent();
    }

    /// <summary>
    /// Delete vessel - Admin only
    /// </summary>
    [HttpDelete("{id}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Delete(int id)
    {
        var errors = new List<string>();
        var success = await _vesselService.DeleteVessel(id, errors);
        if (!success)
        {
            if (errors.Any(e => e.Contains("n�o encontrado", StringComparison.OrdinalIgnoreCase)))
                return NotFound(errors);
            return BadRequest(errors);
        }
        return NoContent();
    }
    
}
