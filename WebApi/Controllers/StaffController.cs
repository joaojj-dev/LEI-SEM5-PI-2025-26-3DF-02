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
    public IActionResult GetAll()
    {
        return Ok(_service.GetAll());
    }

    [HttpGet("{id}")]
    public IActionResult GetById(long id)
    {
        var staff = _service.GetById(id);
        if (staff == null) return NotFound();
        return Ok(staff);
    }

    [HttpGet("mecanographic/{mecanographicNumber}")]
    public IActionResult GetByMecanographicNumber(string mecanographicNumber)
    {
        var staff = _service.GetByMecanographicNumber(mecanographicNumber);
        if (staff == null) return NotFound();
        return Ok(staff);
    }

    [HttpGet("search")]
    public IActionResult Search(
        [FromQuery] string? id,
        [FromQuery] string? name,
        [FromQuery] string? status,
        [FromQuery] string? qualification)
    {
        var results = _service.SearchByFilters(id, name, status, qualification);
        return Ok(results);
    }

    [HttpPost]
    public IActionResult Create([FromBody] CreateStaffDTO dto)
    {
        // Simple email format validation
        if (string.IsNullOrWhiteSpace(dto.Email) || !Regex.IsMatch(dto.Email, @"^[^@\s]+@[^@\s]+\.[^@\s]+$"))
        {
            return BadRequest("Invalid email format");
        }

        var errorMessages = new List<string>();
        var createdDto = _service.Create(dto, errorMessages);

        if (errorMessages.Count > 0 || createdDto == null)
        {
            return BadRequest(string.Join("; ", errorMessages));
        }

        return CreatedAtAction(nameof(GetById), new { id = createdDto.Id }, createdDto);
    }

    [HttpPut("{mecanographicNumber}/update")]
    public IActionResult Update(string mecanographicNumber, [FromBody] UpdateStaffDTO dto)
    {
        var errorMessages = new List<string>();
        var success = _service.Update(mecanographicNumber, dto, errorMessages);

        if (!success)
        {
            return BadRequest(string.Join("; ", errorMessages));
        }

        return NoContent();
    }

    [HttpPatch("{mecanographicNumber}/deactivate")]
    public IActionResult Deactivate(string mecanographicNumber)
    {
        var errorMessages = new List<string>();
        var success = _service.Deactivate(mecanographicNumber, errorMessages);

        if (!success)
        {
            return BadRequest(string.Join("; ", errorMessages));
        }

        return NoContent();
    }

    [HttpPatch("{mecanographicNumber}/reactivate")]
    public IActionResult Reactivate(string mecanographicNumber)
    {
        var errorMessages = new List<string>();
        var success = _service.Reactivate(mecanographicNumber, errorMessages);

        if (!success)
        {
            return BadRequest(string.Join("; ", errorMessages));
        }

        return NoContent();
    }
}
