using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OEM.Backend.Models;
using OEM.Backend.Services;

namespace OEM.Backend.Controllers;

[ApiController]
[Route("api/incident-types")]
public class IncidentTypesController : ControllerBase
{
    private readonly IEntityStore<IncidentType> _store;

    public IncidentTypesController(IEntityStore<IncidentType> store)
    {
        _store = store;
    }

    [HttpGet]
    [Authorize(Policy = "Operations.Read")]
    public ActionResult<IEnumerable<IncidentType>> GetAll() => Ok(_store.GetAll());

    [HttpGet("{id:guid}")]
    [Authorize(Policy = "Operations.Read")]
    public ActionResult<IncidentType> GetById(Guid id)
    {
        var entity = _store.Get(id);
        return entity is null ? NotFound() : Ok(entity);
    }

    [HttpPost]
    [Authorize(Policy = "Operations.Write")]
    public ActionResult<IncidentType> Create([FromBody] IncidentTypeRequest request)
    {
        var entity = new IncidentType
        {
            Code = request.Code.Trim(),
            Name = request.Name.Trim(),
            Severity = request.Severity?.Trim() ?? "Info",
            Description = request.Description
        };

        _store.Add(entity);
        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, entity);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Policy = "Operations.Write")]
    public IActionResult Update(Guid id, [FromBody] IncidentTypeUpdateRequest request)
    {
        var existing = _store.Get(id);
        if (existing is null) return NotFound();

        existing.Code = request.Code?.Trim() ?? existing.Code;
        existing.Name = request.Name?.Trim() ?? existing.Name;
        existing.Severity = request.Severity?.Trim() ?? existing.Severity;
        existing.Description = request.Description ?? existing.Description;

        _store.Update(id, existing);
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Policy = "Operations.Write")]
    public IActionResult Delete(Guid id)
    {
        var deleted = _store.Delete(id);
        return deleted ? NoContent() : NotFound();
    }
}

public class IncidentTypeRequest
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Severity { get; set; }
    public string? Description { get; set; }
}

public class IncidentTypeUpdateRequest
{
    public string? Code { get; set; }
    public string? Name { get; set; }
    public string? Severity { get; set; }
    public string? Description { get; set; }
}
