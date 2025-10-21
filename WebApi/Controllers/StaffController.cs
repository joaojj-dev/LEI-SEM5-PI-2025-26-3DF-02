using Application.DTO.Staff;
using Application.Services.Staff;
using Microsoft.AspNetCore.Mvc;
using System.Text.RegularExpressions;

namespace WebApi.Controllers;

[ApiController]
[Route("api/staff")]
public class StaffController : ControllerBase
{
    private readonly IStaffService _service;

    public StaffController(IStaffService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var staffList = await _service.GetAll();
        return Ok(staffList);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(long id)
    {
        var staff = await _service.GetById(id);
        if (staff == null) return NotFound();
        return Ok(staff);
    }

    [HttpGet("mecanographic/{mecanographicNumber}")]
    public async Task<IActionResult> GetByMecanographicNumber(string mecanographicNumber)
    {
        var staff = await _service.GetByMecanographicNumber(mecanographicNumber);
        if (staff == null) return NotFound();
        return Ok(staff);
    }

    [HttpGet("search")]
    public async Task<IActionResult> Search(
        [FromQuery] string? id,
        [FromQuery] string? name,
        [FromQuery] string? status,
        [FromQuery] string? qualification)
    {
        var results = await _service.SearchByFilters(id, name, status, qualification);
        return Ok(results);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateStaffDTO dto)
    {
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

    [HttpPut("{mecanographicNumber}/update")]
    public async Task<IActionResult> Update(string mecanographicNumber, [FromBody] UpdateStaffDTO dto)
    {
        var errorMessages = new List<string>();
        var success = await _service.Update(mecanographicNumber, dto, errorMessages);

        if (!success)
        {
            return BadRequest(string.Join("; ", errorMessages));
        }

        return NoContent();
    }

    [HttpPatch("{mecanographicNumber}/deactivate")]
    public async Task<IActionResult> Deactivate(string mecanographicNumber)
    {
        var errorMessages = new List<string>();
        var success = await _service.Deactivate(mecanographicNumber, errorMessages);

        if (!success)
        {
            return BadRequest(string.Join("; ", errorMessages));
        }

        return NoContent();
    }

    [HttpPatch("{mecanographicNumber}/reactivate")]
    public async Task<IActionResult> Reactivate(string mecanographicNumber)
    {
        var errorMessages = new List<string>();
        var success = await _service.Reactivate(mecanographicNumber, errorMessages);

        if (!success)
        {
            return BadRequest(string.Join("; ", errorMessages));
        }

        return NoContent();
    }
}
