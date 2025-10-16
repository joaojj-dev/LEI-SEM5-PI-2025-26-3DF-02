using Application.DTO.Representative;
using Application.Services.Organization;
using Microsoft.AspNetCore.Mvc;
using System.Text.RegularExpressions;
using Application.DTO.Organization;

namespace WebApi.Controllers;

[ApiController]
[Route("api/organization")]
public class OrganizationController(IOrganizationService service) : ControllerBase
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
    public IActionResult Create([FromBody] CreateOrganizationDTO dto)
    {
        // Simple email format validation
        if (string.IsNullOrWhiteSpace(dto.LegalName) || string.IsNullOrWhiteSpace(dto.AlternateName))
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
    public IActionResult Update(long id, [FromBody] UpdateOrganizationDTO dto)
    {
        try
        {
            service.Update(id, dto);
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
}
