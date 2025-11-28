using Application.DTO.PhysicalResource;
using Application.Services.PhysicalResource;
using Domain.Model.PhysicalResource;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

[ApiController]
[Route("api/physicalresource")]
[Authorize(Policy = "LogisticsOrAdmin")]
public class PhysicalResourceController : ControllerBase
{
    private readonly IPhysicalResourceService _service;

    public PhysicalResourceController(IPhysicalResourceService service)
    {
        _service = service ?? throw new ArgumentNullException(nameof(service));
    }

    [HttpGet]
    public IActionResult GetAll()
    {
        try
        {
            var resources = _service.GetAll();
            return Ok(resources);
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }
    }

    [HttpGet("{id}")]
    public IActionResult GetById(long id)
    {
        try
        {
            var resource = _service.GetById(id);
            if (resource == null)
                return NotFound($"Physical resource with ID {id} not found.");

            return Ok(resource);
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }
    }

    [HttpGet("code/{code}")]
    public IActionResult GetByCode(string code)
    {
        try
        {
            var resource = _service.GetByCode(code);
            return Ok(resource);
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }
    }

    [HttpGet("search")]
    public IActionResult Search(
        [FromQuery] string? code,
        [FromQuery] string? description,
        [FromQuery] string? kind,
        [FromQuery] string? status)
    {
        try
        {
            var resources = _service.Search(code, description, kind, status);
            return Ok(resources);
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }
    }

    [HttpGet("kinds")]
    public IActionResult GetResourceKinds()
    {
        try
        {
            var kinds = Enum.GetNames(typeof(ResourceKind)).ToList();
            return Ok(kinds);
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreatePhysicalResourceDto dto)
    {
        try
        {
            if (dto == null)
                return BadRequest("Request body cannot be null.");

            var createdResource = await _service.RegisterPhysicalResource(dto);
            return CreatedAtAction(nameof(GetByCode), new { code = createdResource.Code }, createdResource);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(ex.Message);
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }
    }

    [HttpPut("{code}")]
    public async Task<IActionResult> Update(string code, [FromBody] UpdatePhysicalResourceDto dto)
    {
        try
        {
            if (dto == null)
                return BadRequest("Request body cannot be null.");

            await _service.UpdatePhysicalResource(code, dto);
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
        catch (Exception ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }
    }

    [HttpPatch("{code}/deactivate")]
    public IActionResult Deactivate(string code)
    {
        try
        {
            _service.DeactivatePhysicalResource(code);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }
    }

    [HttpPatch("{code}/reactivate")]
    public IActionResult Reactivate(string code)
    {
        try
        {
            _service.ReactivatePhysicalResource(code);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }
    }

    [HttpPatch("{code}/maintenance")]
    public IActionResult SetUnderMaintenance(string code)
    {
        try
        {
            _service.SetUnderMaintenance(code);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }
    }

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
