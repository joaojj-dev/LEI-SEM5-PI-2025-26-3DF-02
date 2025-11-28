using Application.DTO.Staff;
using Application.Services.Staff;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Text.RegularExpressions;

namespace WebApi.Controllers;

/// <summary>
/// US 3.2.4: All routes protected with RBAC
/// </summary>
[ApiController]
[Route("api/staff")]
[Authorize] // Require authentication for all endpoints
public class StaffController : ControllerBase
{
    private readonly IStaffService _service;
    private readonly ILogger<StaffController> _logger;

    public StaffController(IStaffService service, ILogger<StaffController> logger)
    {
        _service = service;
        _logger = logger;
    }

    /// <summary>
    /// Get all staff - Logistics Operator or Admin
    /// </summary>
    [HttpGet]
    [Authorize(Policy = "LogisticsOrAdmin")]
    public async Task<IActionResult> GetAll()
    {
        _logger.LogInformation("GetAll staff called by user");
        var staffList = await _service.GetAll();
        return Ok(staffList);
    }

    /// <summary>
    /// Get staff by ID - Logistics Operator or Admin
    /// </summary>
    [HttpGet("{id}")]
    [Authorize(Policy = "LogisticsOrAdmin")]
    public async Task<IActionResult> GetById(long id)
    {
        var staff = await _service.GetById(id);
        if (staff == null) return NotFound();
        return Ok(staff);
    }

    [HttpGet("mecanographic/{mecanographicNumber}")]
    [Authorize(Policy = "LogisticsOrAdmin")]
    public async Task<IActionResult> GetByMecanographicNumber(string mecanographicNumber)
    {
        var staff = await _service.GetByMecanographicNumber(mecanographicNumber);
        if (staff == null) return NotFound();
        return Ok(staff);
    }

    /// <summary>
    /// Search staff - Logistics Operator or Admin
    /// </summary>
    [HttpGet("search")]
    [Authorize(Policy = "LogisticsOrAdmin")]
    public async Task<IActionResult> Search(
        [FromQuery] string? id,
        [FromQuery] string? name,
        [FromQuery] string? status,
        [FromQuery] string? qualification)
    {
        var results = await _service.SearchByFilters(id, name, status, qualification);
        return Ok(results);
    }

    /// <summary>
    /// Create staff - Logistics Operator or Admin
    /// </summary>
    [HttpPost]
    [Authorize(Policy = "LogisticsOrAdmin")]
    public async Task<IActionResult> Create([FromBody] CreateStaffDTO dto)
    {
        _logger.LogInformation("Creating new staff member");

        // Simple email format validation
        if (string.IsNullOrWhiteSpace(dto.Email) || !Regex.IsMatch(dto.Email, @"^[^@\s]+@[^@\s]+\.[^@\s]+$"))
        {
            return BadRequest("Invalid email format");
        }

        var errorMessages = new List<string>();
        var createdDto = await _service.Create(dto, errorMessages);

        if (errorMessages.Count > 0 || createdDto == null)
        {
            return BadRequest(string.Join("; ", errorMessages));
        }

        return CreatedAtAction(nameof(GetById), new { id = createdDto.Id }, createdDto);
    }

    /// <summary>
    /// Update staff - Logistics Operator or Admin
    /// </summary>
    [HttpPut("{mecanographicNumber}/update")]
    [Authorize(Policy = "LogisticsOrAdmin")]
    public async Task<IActionResult> Update(string mecanographicNumber, [FromBody] UpdateStaffDTO dto)
    {
        _logger.LogInformation("Updating staff member {MecanographicNumber}", mecanographicNumber);

        var errorMessages = new List<string>();
        var success = await _service.Update(mecanographicNumber, dto, errorMessages);

        if (!success)
        {
            return BadRequest(string.Join("; ", errorMessages));
        }

        return NoContent();
    }

    /// <summary>
    /// Deactivate staff - Logistics Operator or Admin
    /// </summary>
    [HttpPatch("{mecanographicNumber}/deactivate")]
    [Authorize(Policy = "LogisticsOrAdmin")]
    public async Task<IActionResult> Deactivate(string mecanographicNumber)
    {
        _logger.LogInformation("Deactivating staff member {MecanographicNumber}", mecanographicNumber);

        var errorMessages = new List<string>();
        var success = await _service.Deactivate(mecanographicNumber, errorMessages);

        if (!success)
        {
            return BadRequest(string.Join("; ", errorMessages));
        }

        return NoContent();
    }

    /// <summary>
    /// Reactivate staff - Logistics Operator or Admin
    /// </summary>
    [HttpPatch("{mecanographicNumber}/reactivate")]
    [Authorize(Policy = "LogisticsOrAdmin")]
    public async Task<IActionResult> Reactivate(string mecanographicNumber)
    {
        _logger.LogInformation("Reactivating staff member {MecanographicNumber}", mecanographicNumber);

        var errorMessages = new List<string>();
        var success = await _service.Reactivate(mecanographicNumber, errorMessages);

        if (!success)
        {
            return BadRequest(string.Join("; ", errorMessages));
        }

        return NoContent();
    }

    /// <summary>
    /// Delete staff - Admin only
    /// </summary>
    [HttpDelete("{id:long}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Delete(long id)
    {
        var errors = new List<string>();
        var success = await _service.Delete(id, errors);
        if (!success)
        {
            if (errors.Any(e => e.Contains("not found", StringComparison.OrdinalIgnoreCase)))
                return NotFound(errors);
            return BadRequest(errors);
        }
        return NoContent();
    }
}
