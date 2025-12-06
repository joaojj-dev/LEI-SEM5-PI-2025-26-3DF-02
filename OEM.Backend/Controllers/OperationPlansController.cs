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
    private readonly IOperationPlanValidationService _validationService;
    private readonly ILogger<OperationPlansController> _logger;

    public OperationPlansController(
        IEntityStore<OperationPlan> store,
        IOperationPlanValidationService validationService,
        ILogger<OperationPlansController> logger)
    {
        _store = store;
        _validationService = validationService;
        _logger = logger;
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

        if (!ModelState.IsValid) return ValidationProblem(ModelState);

        // Validate modification reason is provided (required for audit)
        if (string.IsNullOrWhiteSpace(request.ModificationReason))
        {
            ModelState.AddModelError("ModificationReason", "Modification reason is required for auditing purposes");
            return ValidationProblem(ModelState);
        }

        // Build change log before updating
        var changedFields = new List<string>();
        var oldValues = new List<string>();
        var newValues = new List<string>();

        // Track plan-level changes
        if (request.PlanName != null && request.PlanName.Trim() != existing.PlanName)
        {
            changedFields.Add("PlanName");
            oldValues.Add(existing.PlanName);
            newValues.Add(request.PlanName.Trim());
            existing.PlanName = request.PlanName.Trim();
        }

        if (request.Status != null && request.Status != existing.Status)
        {
            changedFields.Add("Status");
            oldValues.Add(existing.Status);
            newValues.Add(request.Status);
            existing.Status = request.Status;
        }

        if (request.Notes != null && request.Notes != existing.Notes)
        {
            changedFields.Add("Notes");
            oldValues.Add(existing.Notes ?? "");
            newValues.Add(request.Notes);
            existing.Notes = request.Notes;
        }

        // Update operations if provided
        if (request.Operations != null)
        {
            changedFields.Add("Operations");
            oldValues.Add($"{existing.Operations.Count} operations");
            newValues.Add($"{request.Operations.Count} operations");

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

        // Validate for conflicts
        var warnings = _validationService.ValidateUpdate(existing, _store.GetAll());

        // Block update if there are errors
        var errors = warnings.Where(w => w.Severity == "Error").ToList();
        if (errors.Any())
        {
            return BadRequest(new {
                message = "Validation failed",
                errors = errors.Select(e => e.Message).ToList()
            });
        }

        // Update audit fields
        var author = request.ModifiedBy ?? User?.Identity?.Name ?? "Unknown";
        existing.LastModifiedBy = author;
        existing.LastModifiedAt = DateTimeOffset.UtcNow;
        existing.LastModificationReason = request.ModificationReason;

        // Add change log entry
        var changeLog = new OperationPlanChangeLog
        {
            Id = Guid.NewGuid(),
            OperationPlanId = id,
            ChangedAt = DateTimeOffset.UtcNow,
            ChangedBy = author,
            ChangeReason = request.ModificationReason,
            FieldsChanged = string.Join(", ", changedFields),
            OldValues = string.Join(" | ", oldValues),
            NewValues = string.Join(" | ", newValues)
        };
        existing.ChangeHistory.Add(changeLog);

        // Log the change
        _logger.LogInformation(
            "Operation Plan {PlanId} '{PlanName}' updated by {Author}. Reason: {Reason}. Fields: {Fields}",
            id, existing.PlanName, author, request.ModificationReason, string.Join(", ", changedFields));

        // Persist changes
        _store.Update(id, existing);

        // Return with warnings if any
        return Ok(new
        {
            message = warnings.Any() ? "Plan updated with warnings" : "Plan updated successfully",
            warnings = warnings.Select(w => new { w.Field, w.Message, w.Severity }).ToList(),
            plan = existing
        });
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
    public string? Status { get; set; }
    public string? Notes { get; set; }
    public List<PlannedOperationUpdateRequest>? Operations { get; set; }

    // Audit fields (US 4.1.4)
    public string? ModificationReason { get; set; }
    public string? ModifiedBy { get; set; }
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
