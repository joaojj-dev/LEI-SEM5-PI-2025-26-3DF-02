using Application.DTO.Representative;
using Application.Services.Representative;
using Microsoft.AspNetCore.Mvc;
using System.Text.RegularExpressions;

namespace WebApi.Controllers;

[ApiController]
[Route("api/representative")]
public class RepresentativeController(IRepresentativeService service) : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll()
    {
        return Ok(service.GetAll());
    }

    [HttpGet("{id}")]
    public IActionResult GetById(long id)
    {
        var rep = service.GetById(id);
        if (rep == null) return NotFound();
        return Ok(rep);
    }

    [HttpPost]
    public IActionResult Create([FromBody] RepresentativeDTO dto)
    {
        // Simple email format validation
        if (string.IsNullOrWhiteSpace(dto.Email) || !Regex.IsMatch(dto.Email, @"^[^@\s]+@[^@\s]+\.[^@\s]+$"))
        {
            return BadRequest("Invalid email format.");
        }
        try
        {
            var createdDto = service.Create(dto);
            return CreatedAtAction(nameof(GetById), new { id = createdDto.Id }, createdDto);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPut("{id}/update")]
    public IActionResult Update(long id, [FromBody] RepresentativeDTO dto)
    {
        if (id != dto.Id) return BadRequest("ID mismatch between route and body.");
        
        try
        {
            service.Update(dto);
            return NoContent();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(ex.Message);
        }
    }

    [HttpDelete("{id}/deactivate")]
    public IActionResult Deactivate(long id)
    {
        try
        {
            service.Deactivate(id);
            return NoContent();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return NotFound("Representative not found.");
        }
    }

    [HttpPatch("{id}/activate")]
    public IActionResult Activate(long id)
    {
        try
        {
            service.Activate(id);
            return NoContent();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return NotFound("Representative not found.");
        }
    }
}
