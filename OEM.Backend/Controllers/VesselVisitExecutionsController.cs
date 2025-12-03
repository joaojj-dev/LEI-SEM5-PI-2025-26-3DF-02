using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OEM.Backend.Models;
using OEM.Backend.Services;

namespace OEM.Backend.Controllers;

[ApiController]
[Route("api/vessel-visit-executions")]
public class VesselVisitExecutionsController : ControllerBase
{
    private readonly IEntityStore<VesselVisitExecution> _store;
    private readonly IEntityStore<OperationPlan> _plans;

    public VesselVisitExecutionsController(IEntityStore<VesselVisitExecution> store, IEntityStore<OperationPlan> plans)
    {
        _store = store;
        _plans = plans;
    }

    [HttpGet]
    [Authorize(Policy = "Operations.Read")]
    public ActionResult<IEnumerable<VesselVisitExecution>> GetAll() => Ok(_store.GetAll());

    [HttpGet("{id:guid}")]
    [Authorize(Policy = "Operations.Read")]
    public ActionResult<VesselVisitExecution> GetById(Guid id)
    {
        var entity = _store.Get(id);
        return entity is null ? NotFound() : Ok(entity);
    }

    [HttpPost]
    [Authorize(Policy = "Operations.Write")]
    public ActionResult<VesselVisitExecution> Create([FromBody] VesselVisitExecutionRequest request)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);

        if (request.OperationPlanId.HasValue && _plans.Get(request.OperationPlanId.Value) is null)
        {
            ModelState.AddModelError(nameof(request.OperationPlanId), "Referenced operation plan was not found.");
            return ValidationProblem(ModelState);
        }

        var entity = new VesselVisitExecution
        {
            VesselId = request.VesselId.Trim(),
            VesselName = request.VesselName.Trim(),
            ActualArrival = request.ActualArrival,
            ActualDeparture = request.ActualDeparture,
            Berth = request.Berth.Trim(),
            CraneIds = request.CraneIds,
            StaffIds = request.StaffIds,
            OperationPlanId = request.OperationPlanId,
            Notes = request.Notes
        };

        _store.Add(entity);
        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, entity);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Policy = "Operations.Write")]
    public IActionResult Update(Guid id, [FromBody] VesselVisitExecutionUpdateRequest request)
    {
        var existing = _store.Get(id);
        if (existing is null) return NotFound();

        if (request.OperationPlanId.HasValue && _plans.Get(request.OperationPlanId.Value) is null)
        {
            ModelState.AddModelError(nameof(request.OperationPlanId), "Referenced operation plan was not found.");
            return ValidationProblem(ModelState);
        }

        existing.VesselId = request.VesselId?.Trim() ?? existing.VesselId;
        existing.VesselName = request.VesselName?.Trim() ?? existing.VesselName;
        existing.ActualArrival = request.ActualArrival ?? existing.ActualArrival;
        existing.ActualDeparture = request.ActualDeparture ?? existing.ActualDeparture;
        existing.Berth = request.Berth?.Trim() ?? existing.Berth;
        existing.CraneIds = request.CraneIds ?? existing.CraneIds;
        existing.StaffIds = request.StaffIds ?? existing.StaffIds;
        existing.OperationPlanId = request.OperationPlanId ?? existing.OperationPlanId;
        existing.Notes = request.Notes ?? existing.Notes;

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

public class VesselVisitExecutionRequest
{
    public string VesselId { get; set; } = string.Empty;
    public string VesselName { get; set; } = string.Empty;
    public DateTimeOffset ActualArrival { get; set; }
    public DateTimeOffset? ActualDeparture { get; set; }
    public string Berth { get; set; } = string.Empty;
    public string? CraneIds { get; set; }
    public string? StaffIds { get; set; }
    public Guid? OperationPlanId { get; set; }
    public string? Notes { get; set; }
}

public class VesselVisitExecutionUpdateRequest
{
    public string? VesselId { get; set; }
    public string? VesselName { get; set; }
    public DateTimeOffset? ActualArrival { get; set; }
    public DateTimeOffset? ActualDeparture { get; set; }
    public string? Berth { get; set; }
    public string? CraneIds { get; set; }
    public string? StaffIds { get; set; }
    public Guid? OperationPlanId { get; set; }
    public string? Notes { get; set; }
}
