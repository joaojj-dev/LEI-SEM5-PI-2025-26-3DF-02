using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OEM.Backend.Models;
using OEM.Backend.Services;

namespace OEM.Backend.Controllers;

[ApiController]
[Route("api/operation-plans")]
public class OperationPlansController : ControllerBase
{
    private readonly IEntityStore<OperationPlan> _store;

    public OperationPlansController(IEntityStore<OperationPlan> store)
    {
        _store = store;
    }

    [HttpGet]
    [Authorize(Policy = "Operations.Read")]
    public ActionResult<IEnumerable<OperationPlan>> GetAll([FromQuery] DateTimeOffset? from, [FromQuery] DateTimeOffset? to, [FromQuery] string? vesselId)
    {
        var plans = _store.GetAll();

        if (from.HasValue)
        {
            plans = plans.Where(p => PlanDate(p) >= from.Value);
        }

        if (to.HasValue)
        {
            plans = plans.Where(p => PlanDate(p) <= to.Value);
        }

        if (!string.IsNullOrWhiteSpace(vesselId))
        {
            var term = vesselId.Trim();
            plans = plans.Where(p =>
                p.Operations.Any(op =>
                    (!string.IsNullOrWhiteSpace(op.VesselId) && op.VesselId.Contains(term, StringComparison.OrdinalIgnoreCase)) ||
                    (!string.IsNullOrWhiteSpace(op.VesselName) && op.VesselName.Contains(term, StringComparison.OrdinalIgnoreCase))));
        }

        return Ok(plans.OrderByDescending(p => PlanDate(p)).ThenBy(p => p.PlanName));
    }

    [HttpGet("{id:guid}")]
    [Authorize(Policy = "Operations.Read")]
    public ActionResult<OperationPlan> GetById(Guid id)
    {
        var entity = _store.Get(id);
        return entity is null ? NotFound() : Ok(entity);
    }

    [HttpPost]
    [Authorize(Policy = "Operations.Write")]
    public ActionResult<OperationPlan> Create([FromBody] OperationPlanCreateRequest request)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);

        var operations = request.Operations?.Select(op => new PlannedOperation
        {
            Id = Guid.NewGuid(),
            TaskId = op.TaskId,
            VesselId = op.VesselId,
            VesselName = op.VesselName,
            DockId = op.DockId,
            CraneId = op.CraneId,
            StaffId = op.StaffId,
            StorageAreaId = op.StorageAreaId,
            StartTime = op.StartTime,
            EndTime = op.EndTime,
            OperationType = op.OperationType,
            DelayMinutes = op.DelayMinutes,
            NumCranesUsed = op.NumCranesUsed,
            IsMultiCrane = op.IsMultiCrane
        }).ToList() ?? new List<PlannedOperation>();

        var entity = new OperationPlan
        {
            PlanName = request.PlanName.Trim(),
            PlanningRunId = request.PlanningRunId.Trim(),
            GeneratedAt = request.GeneratedAt ?? DateTimeOffset.UtcNow,
            StrategyUsed = request.StrategyUsed?.Trim() ?? string.Empty,
            TargetDate = request.TargetDate ?? string.Empty,
            CreatedBy = request.CreatedBy ?? string.Empty,
            CreatedAt = request.CreatedAt ?? DateTimeOffset.UtcNow,
            Status = "Draft",
            Notes = request.Notes,
            Operations = operations
        };

        _store.Add(entity);
        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, entity);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Policy = "Operations.Write")]
    public IActionResult Update(Guid id, [FromBody] OperationPlanUpdateRequest request)
    {
        var existing = _store.Get(id);
        if (existing is null) return NotFound();

        existing.PlanName = request.PlanName?.Trim() ?? existing.PlanName;
        existing.PlanningRunId = request.PlanningRunId?.Trim() ?? existing.PlanningRunId;
        existing.GeneratedAt = request.GeneratedAt ?? existing.GeneratedAt;
        existing.StrategyUsed = request.StrategyUsed?.Trim() ?? existing.StrategyUsed;
        existing.TargetDate = request.TargetDate ?? existing.TargetDate;
        existing.CreatedBy = request.CreatedBy ?? existing.CreatedBy;
        existing.CreatedAt = request.CreatedAt ?? existing.CreatedAt;
        existing.Notes = request.Notes ?? existing.Notes;
        if (request.Operations != null)
        {
            existing.Operations = request.Operations.Select(op => new PlannedOperation
            {
                Id = op.Id ?? Guid.NewGuid(),
                TaskId = op.TaskId,
                VesselId = op.VesselId,
                VesselName = op.VesselName,
                DockId = op.DockId,
                CraneId = op.CraneId,
                StaffId = op.StaffId,
                StorageAreaId = op.StorageAreaId,
                StartTime = op.StartTime,
                EndTime = op.EndTime,
                OperationType = op.OperationType,
                DelayMinutes = op.DelayMinutes,
                NumCranesUsed = op.NumCranesUsed,
                IsMultiCrane = op.IsMultiCrane
            }).ToList();
        }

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

    private static DateTimeOffset PlanDate(OperationPlan p)
    {
        // Prefer earliest operation start, then TargetDate, then GeneratedAt.
        var opStart = p.Operations
            .Where(op => op.StartTime.HasValue)
            .Select(op => op.StartTime!.Value)
            .OrderBy(d => d)
            .FirstOrDefault();
        if (opStart != default) return opStart;

        if (DateTimeOffset.TryParse(p.TargetDate, out var target))
        {
            return target;
        }

        return p.GeneratedAt;
    }
}

public class OperationPlanCreateRequest
{
    public string PlanName { get; set; } = string.Empty;
    public string PlanningRunId { get; set; } = string.Empty;
    public DateTimeOffset? GeneratedAt { get; set; }
    public string? StrategyUsed { get; set; }
    public string TargetDate { get; set; } = string.Empty;
    public string? CreatedBy { get; set; }
    public DateTimeOffset? CreatedAt { get; set; }
    public string? Notes { get; set; }
    public List<PlannedOperationRequest>? Operations { get; set; }
}

public class OperationPlanUpdateRequest
{
    public string? PlanName { get; set; }
    public string? PlanningRunId { get; set; }
    public DateTimeOffset? GeneratedAt { get; set; }
    public string? StrategyUsed { get; set; }
    public string? TargetDate { get; set; }
    public string? CreatedBy { get; set; }
    public DateTimeOffset? CreatedAt { get; set; }
    public string? Notes { get; set; }
    public List<PlannedOperationUpdateRequest>? Operations { get; set; }
}

public class PlannedOperationRequest
{
    public string? TaskId { get; set; }
    public string? VesselId { get; set; }
    public string? VesselName { get; set; }
    public string? DockId { get; set; }
    public string? CraneId { get; set; }
    public string? StaffId { get; set; }
    public string? StorageAreaId { get; set; }
    public DateTimeOffset? StartTime { get; set; }
    public DateTimeOffset? EndTime { get; set; }
    public string? OperationType { get; set; }
    public int? DelayMinutes { get; set; }
    public int? NumCranesUsed { get; set; }
    public bool? IsMultiCrane { get; set; }
}

public class PlannedOperationUpdateRequest : PlannedOperationRequest
{
    public Guid? Id { get; set; }
}
