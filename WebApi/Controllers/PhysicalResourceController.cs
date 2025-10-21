using Application.DTO.PhysicalResource;
using Application.Services.PhysicalResource;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

[ApiController]
[Route("api/physicalresource")]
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

    [HttpPost]
    public IActionResult Create([FromBody] CreatePhysicalResourceDto dto)
    {
        try
        {
            if (dto == null)
                return BadRequest("Request body cannot be null.");

            var createdResource = _service.RegisterPhysicalResource(dto);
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
    public IActionResult Update(string code, [FromBody] UpdatePhysicalResourceDto dto)
    {
        try
        {
            if (dto == null)
                return BadRequest("Request body cannot be null.");

            var updatedResource = _service.UpdatePhysicalResource(code, dto);
            return Ok(updatedResource);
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
            var resource = _service.DeactivatePhysicalResource(code);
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

    [HttpPatch("{code}/reactivate")]
    public IActionResult Reactivate(string code)
    {
        try
        {
            var resource = _service.ReactivatePhysicalResource(code);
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

    [HttpPatch("{code}/maintenance")]
    public IActionResult SetUnderMaintenance(string code)
    {
        try
        {
            var resource = _service.SetUnderMaintenance(code);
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
}

