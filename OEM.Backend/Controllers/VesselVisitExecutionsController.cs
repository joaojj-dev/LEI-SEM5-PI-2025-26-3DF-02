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

        // Validate VvnId is provided (required field)
        if (request.VvnId <= 0)
        {
            ModelState.AddModelError(nameof(request.VvnId), "A valid Vessel Visit Notification ID is required.");
            return ValidationProblem(ModelState);
        }

        // Check if VVN is already associated with another VVE
        var existingVve = _store.GetAll().FirstOrDefault(v => v.VvnId == request.VvnId);
        if (existingVve != null)
        {
            ModelState.AddModelError(nameof(request.VvnId),
                $"This Vessel Visit Notification is already associated with VVE {existingVve.VveId}. Each VVN can only have one VVE.");
            return ValidationProblem(ModelState);
        }

        // Get user ID from claims
        var userId = User?.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value
                     ?? User?.FindFirst("sub")?.Value
                     ?? User?.FindFirst("preferred_username")?.Value
                     ?? "system";

        // Generate VVE-{sequence} identifier
        var allVves = _store.GetAll();
        var maxSequence = allVves.Any() ? allVves
            .Select(v => v.VveId)
            .Where(id => !string.IsNullOrEmpty(id) && id.StartsWith("VVE-"))
            .Select(id => int.TryParse(id.Substring(4), out var num) ? num : 0)
            .DefaultIfEmpty(0)
            .Max() : 0;
        var nextSequence = maxSequence + 1;
        var vveId = $"VVE-{nextSequence}";

        var entity = new VesselVisitExecution
        {
            VveId = vveId,
            VvnId = request.VvnId,
            VesselId = request.VesselId.Trim(),
            VesselName = request.VesselName.Trim(),
            ActualArrival = request.ActualArrival,
            ActualDeparture = request.ActualDeparture,
            Berth = request.Berth.Trim(),
            BerthTime = request.BerthTime,
            CraneIds = request.CraneIds,
            StaffIds = request.StaffIds,
            CreatedBy = userId,
            CreatedAt = DateTimeOffset.UtcNow,
            Status = "In Progress",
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

        // US 4.1.8: Track when the modification was made
        existing.LastModifiedAt = DateTimeOffset.UtcNow;

        existing.VesselId = request.VesselId?.Trim() ?? existing.VesselId;
        existing.VesselName = request.VesselName?.Trim() ?? existing.VesselName;
        existing.ActualArrival = request.ActualArrival ?? existing.ActualArrival;
        existing.ActualDeparture = request.ActualDeparture ?? existing.ActualDeparture;

        // US 4.1.8: Track berth time updates
        if (request.BerthTime.HasValue)
        {
            existing.BerthTime = request.BerthTime;
        }

        existing.CraneIds = request.CraneIds ?? existing.CraneIds;
        existing.StaffIds = request.StaffIds ?? existing.StaffIds;

        // US 4.1.8: Update berth and check for dock change
        if (!string.IsNullOrEmpty(request.Berth))
        {
            var newBerth = request.Berth.Trim();
            existing.Berth = newBerth;
        }

        existing.Notes = request.Notes ?? existing.Notes;

        // US 4.1.9: Update executed operations
        if (request.ExecutedOperations != null)
        {
            var operatorId = User.FindFirst("sub")?.Value ?? User.Identity?.Name ?? "system";
            var now = DateTimeOffset.UtcNow;

            existing.ExecutedOperations = request.ExecutedOperations.Select(op => new ExecutedOperation
            {
                Id = string.IsNullOrEmpty(op.Id) ? Guid.NewGuid() : Guid.Parse(op.Id),
                VesselVisitExecutionId = id,
                PlannedOperationId = op.PlannedOperationId,
                OperationType = op.OperationType,
                ContainerId = op.ContainerId,
                ContainerType = op.ContainerType,
                WeightKg = op.WeightKg,
                Bay = op.Bay,
                Row = op.Row,
                Tier = op.Tier,
                PlannedStartTime = op.PlannedStartTime,
                PlannedEndTime = op.PlannedEndTime,
                ActualStartTime = op.ActualStartTime,
                ActualEndTime = op.ActualEndTime,
                Status = op.Status,
                CraneId = op.CraneId,
                StaffId = op.StaffId,
                StorageAreaId = op.StorageAreaId,
                ResourcesUsed = op.ResourcesUsed,
                DelayMinutes = op.DelayMinutes,
                Notes = op.Notes,
                ModifiedBy = operatorId,
                ModifiedAt = now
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
}

public class VesselVisitExecutionRequest
{
    public int VvnId { get; set; } // Reference to Vessel Visit Notification (REQUIRED)
    public string VesselId { get; set; } = string.Empty;
    public string VesselName { get; set; } = string.Empty;
    public DateTimeOffset ActualArrival { get; set; }
    public DateTimeOffset? ActualDeparture { get; set; }
    public string Berth { get; set; } = string.Empty;
    public DateTimeOffset? BerthTime { get; set; }
    public string? CraneIds { get; set; }
    public string? StaffIds { get; set; }
    public string? Notes { get; set; }
}

public class ExecutedOperationRequest
{
    public string? Id { get; set; }
    public string? PlannedOperationId { get; set; }
    public string OperationType { get; set; } = string.Empty; // LOAD or UNLOAD
    public string? ContainerId { get; set; }
    public string? ContainerType { get; set; }
    public int? WeightKg { get; set; }
    public int? Bay { get; set; }
    public int? Row { get; set; }
    public int? Tier { get; set; }
    public DateTimeOffset? PlannedStartTime { get; set; }
    public DateTimeOffset? PlannedEndTime { get; set; }
    public DateTimeOffset? ActualStartTime { get; set; }
    public DateTimeOffset? ActualEndTime { get; set; }
    public string Status { get; set; } = "planned"; // planned, started, completed, delayed
    public string? CraneId { get; set; }
    public string? StaffId { get; set; }
    public string? StorageAreaId { get; set; }
    public string? ResourcesUsed { get; set; }
    public int? DelayMinutes { get; set; }
    public string? Notes { get; set; }
}

public class VesselVisitExecutionUpdateRequest
{
    public string? VesselId { get; set; }
    public string? VesselName { get; set; }
    public DateTimeOffset? ActualArrival { get; set; }
    public DateTimeOffset? ActualDeparture { get; set; }
    public string? Berth { get; set; }
    public DateTimeOffset? BerthTime { get; set; }
    public string? CraneIds { get; set; }
    public string? StaffIds { get; set; }
    public string? Notes { get; set; }
    public List<ExecutedOperationRequest>? ExecutedOperations { get; set; } // US 4.1.9
}
