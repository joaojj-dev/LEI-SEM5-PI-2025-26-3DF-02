using Application.DTO.Representative;
using Application.Services.Representative;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Text.RegularExpressions;

namespace WebApi.Controllers;

[ApiController]
[Route("api/representative")]
[Authorize] // default auth; method-level policies below
public class RepresentativeController : ControllerBase
{
    private readonly IRepresentativeService _service;

    public RepresentativeController(IRepresentativeService service)
    {
        _service = service;
    }

    [HttpGet]
    [Authorize(Policy = "AllRoles")] // allow viewers to read reps for filters
    public IActionResult GetAll()
    {
        return Ok(_service.GetAll());
    }

    [HttpGet("{id}")]
    [Authorize(Policy = "AllRoles")]
    public IActionResult GetById(long id)
    {
        var rep = _service.GetById(id);
        if (rep == null) return NotFound();
        return Ok(rep);
    }

    [HttpPost]
    [Authorize(Policy = "PortAuthorityOrAdmin")]
    public IActionResult Create([FromBody] CreateRepresentativeDTO dto)
    {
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

    [HttpPut("{id}")]
    [Authorize(Policy = "PortAuthorityOrAdmin")]
    public IActionResult Update(long id, [FromBody] UpdateRepresentativeDTO dto)
    {
        var errorMessages = new List<string>();
        var success = _service.Update(id, dto, errorMessages);

        if (!success)
        {
            return BadRequest(string.Join("; ", errorMessages));
        }

        return NoContent();
    }

    [HttpPatch("{id}/deactivate")]
    [Authorize(Policy = "PortAuthorityOrAdmin")]
    public IActionResult Deactivate(long id)
    {
        var errorMessages = new List<string>();
        var success = _service.Deactivate(id, errorMessages);

        if (!success)
        {
            return BadRequest(string.Join("; ", errorMessages));
        }

        return NoContent();
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "AdminOnly")]
    public IActionResult Delete(long id)
    {
        var errorMessages = new List<string>();
        var success = _service.Delete(id, errorMessages);

        if (!success)
        {
            if (errorMessages.Any(e => e.Contains("not found", StringComparison.OrdinalIgnoreCase)))
                return NotFound(string.Join("; ", errorMessages));
            return BadRequest(string.Join("; ", errorMessages));
        }

        return NoContent();
    }
}
