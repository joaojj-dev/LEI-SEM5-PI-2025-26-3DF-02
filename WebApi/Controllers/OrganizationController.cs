using Application.Services.Organization;
using Microsoft.AspNetCore.Mvc;
using Application.DTO.Organization;
using Microsoft.IdentityModel.Tokens;
using Microsoft.AspNetCore.Authorization;

namespace WebApi.Controllers;

[ApiController]
[Route("api/organization")]
[Authorize(Policy = "PortAuthorityOrAdmin")]
public class OrganizationController(IOrganizationService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var organizations = await service.GetAll();
        return Ok(organizations);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(long id)
    {
        var rep = await service.GetById(id);
        if (rep == null) return NotFound();
        return Ok(rep);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateOrganizationDTO dto)
    {
        if (string.IsNullOrWhiteSpace(dto.LegalName) || string.IsNullOrWhiteSpace(dto.AlternateName))
        {
            return BadRequest("LegalName and AlternateName are required.");
        }
        
        if (dto.Representatives.IsNullOrEmpty())
        {
            return BadRequest("An organization must have at least one representative.");
        }
        try
        {
            var createdDto = await service.Create(dto);
            return CreatedAtAction(nameof(GetById), new { id = createdDto.Id }, createdDto);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (Microsoft.EntityFrameworkCore.DbUpdateException ex) 
            when (ex.InnerException is Microsoft.Data.Sqlite.SqliteException sqliteEx 
                  && sqliteEx.SqliteErrorCode == 19)
        {
            return Conflict("Organization Contains duplicate Information");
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

    [HttpDelete("{id}")]
    [Authorize(Policy = "AdminOnly")]
    public IActionResult Delete(long id)
    {
        var errors = new List<string>();
        var ok = service.Delete(id, errors);
        if (!ok)
        {
            if (errors.Any(e => e.Contains("not found", StringComparison.OrdinalIgnoreCase)))
            {
                return NotFound(errors);
            }
            return BadRequest(errors);
        }
        return NoContent();
    }
}
