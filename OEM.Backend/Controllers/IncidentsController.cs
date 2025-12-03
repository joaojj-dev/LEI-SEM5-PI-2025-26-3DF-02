using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OEM.Backend.Models;
using OEM.Backend.Services;

namespace OEM.Backend.Controllers;

[ApiController]
[Route("api/incidents")]
public class IncidentsController : ControllerBase
{
    private readonly IEntityStore<Incident> _store;
    private readonly IEntityStore<IncidentType> _types;
    private readonly IEntityStore<VesselVisitExecution> _executions;

    public IncidentsController(
        IEntityStore<Incident> store,
        IEntityStore<IncidentType> types,
        IEntityStore<VesselVisitExecution> executions)
    {
        _store = store;
        _types = types;
        _executions = executions;
    }

    [HttpGet]
    [Authorize(Policy = "Operations.Read")]
    public ActionResult<IEnumerable<Incident>> GetAll() => Ok(_store.GetAll());

    [HttpGet("{id:guid}")]
    [Authorize(Policy = "Operations.Read")]
    public ActionResult<Incident> GetById(Guid id)
    {
        var entity = _store.Get(id);
        return entity is null ? NotFound() : Ok(entity);
    }

    [HttpPost]
    [Authorize(Policy = "Operations.Write")]
    public ActionResult<Incident> Create([FromBody] IncidentRequest request)
    {
        if (_types.Get(request.IncidentTypeId) is null)
        {
            ModelState.AddModelError(nameof(request.IncidentTypeId), "Incident type not found.");
            return ValidationProblem(ModelState);
        }
        if (_executions.Get(request.VesselVisitExecutionId) is null)
        {
            ModelState.AddModelError(nameof(request.VesselVisitExecutionId), "Vessel visit execution not found.");
            return ValidationProblem(ModelState);
        }

        var entity = new Incident
        {
            IncidentTypeId = request.IncidentTypeId,
            VesselVisitExecutionId = request.VesselVisitExecutionId,
            Summary = request.Summary.Trim(),
            Impact = request.Impact,
            OccurredAt = request.OccurredAt ?? DateTimeOffset.UtcNow,
            Resolution = request.Resolution
        };

        _store.Add(entity);
        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, entity);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Policy = "Operations.Write")]
    public IActionResult Update(Guid id, [FromBody] IncidentUpdateRequest request)
    {
        var existing = _store.Get(id);
        if (existing is null) return NotFound();

        if (request.IncidentTypeId.HasValue && _types.Get(request.IncidentTypeId.Value) is null)
        {
            ModelState.AddModelError(nameof(request.IncidentTypeId), "Incident type not found.");
            return ValidationProblem(ModelState);
        }
        if (request.VesselVisitExecutionId.HasValue && _executions.Get(request.VesselVisitExecutionId.Value) is null)
        {
            ModelState.AddModelError(nameof(request.VesselVisitExecutionId), "Vessel visit execution not found.");
            return ValidationProblem(ModelState);
        }

        existing.IncidentTypeId = request.IncidentTypeId ?? existing.IncidentTypeId;
        existing.VesselVisitExecutionId = request.VesselVisitExecutionId ?? existing.VesselVisitExecutionId;
        existing.Summary = request.Summary?.Trim() ?? existing.Summary;
        existing.Impact = request.Impact ?? existing.Impact;
        existing.OccurredAt = request.OccurredAt ?? existing.OccurredAt;
        existing.Resolution = request.Resolution ?? existing.Resolution;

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

public class IncidentRequest
{
    public Guid IncidentTypeId { get; set; }
    public Guid VesselVisitExecutionId { get; set; }
    public string Summary { get; set; } = string.Empty;
    public string? Impact { get; set; }
    public DateTimeOffset? OccurredAt { get; set; }
    public string? Resolution { get; set; }
}

public class IncidentUpdateRequest
{
    public Guid? IncidentTypeId { get; set; }
    public Guid? VesselVisitExecutionId { get; set; }
    public string? Summary { get; set; }
    public string? Impact { get; set; }
    public DateTimeOffset? OccurredAt { get; set; }
    public string? Resolution { get; set; }
}
