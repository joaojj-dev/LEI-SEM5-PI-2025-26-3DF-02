using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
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
    public ActionResult<IEnumerable<VesselVisitExecutionSummaryDto>> GetAll(
        [FromQuery] DateTimeOffset? from,
        [FromQuery] DateTimeOffset? to,
        [FromQuery] string? vessel,
        [FromQuery] string? status)
    {
        var vvEs = _store.GetAll();

        if (from.HasValue)
        {
            vvEs = vvEs.Where(v => v.ActualArrival >= from.Value);
        }

        if (to.HasValue)
        {
            vvEs = vvEs.Where(v => v.ActualArrival <= to.Value);
        }

        if (!string.IsNullOrWhiteSpace(vessel))
        {
            var term = vessel.Trim();
            vvEs = vvEs.Where(v =>
                (!string.IsNullOrWhiteSpace(v.VesselId) &&
                 v.VesselId.Contains(term, StringComparison.OrdinalIgnoreCase)) ||
                (!string.IsNullOrWhiteSpace(v.VesselName) &&
                 v.VesselName.Contains(term, StringComparison.OrdinalIgnoreCase)));
        }

        if (!string.IsNullOrWhiteSpace(status))
        {
            var normalized = status.Trim();
            vvEs = vvEs.Where(v =>
                string.Equals(v.Status, normalized, StringComparison.OrdinalIgnoreCase));
        }

        var result = vvEs
            .OrderByDescending(v => v.ActualArrival)
            .Select(MapToSummary);

        return Ok(result);
    }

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
            ActualBerthTime = request.ActualBerthTime,
            ActualUnberthTime = request.ActualUnberthTime,
            ActualPortDeparture = request.ActualPortDeparture,
            ActualDeparture = request.ActualDeparture ?? request.ActualPortDeparture,
            Berth = request.Berth.Trim(),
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

        var isAdmin = User?.IsInRole("admin") ?? false;
        if (string.Equals(existing.Status, "Completed", StringComparison.OrdinalIgnoreCase) && !isAdmin)
        {
            return BadRequest(new { message = "Completed VVEs can only be modified by admin users." });
        }

        existing.VesselId = request.VesselId?.Trim() ?? existing.VesselId;
        existing.VesselName = request.VesselName?.Trim() ?? existing.VesselName;
        existing.ActualArrival = request.ActualArrival ?? existing.ActualArrival;
        existing.ActualBerthTime = request.ActualBerthTime ?? existing.ActualBerthTime;
        existing.ActualUnberthTime = request.ActualUnberthTime ?? existing.ActualUnberthTime;
        existing.ActualPortDeparture = request.ActualPortDeparture ?? existing.ActualPortDeparture;
        existing.ActualDeparture = request.ActualDeparture
                                   ?? request.ActualPortDeparture
                                   ?? existing.ActualDeparture;
        existing.Berth = request.Berth?.Trim() ?? existing.Berth;
        existing.CraneIds = request.CraneIds ?? existing.CraneIds;
        existing.StaffIds = request.StaffIds ?? existing.StaffIds;
        existing.Notes = request.Notes ?? existing.Notes;

        _store.Update(id, existing);
        return NoContent();
    }

    [HttpPost("{id:guid}/complete")]
    [Authorize(Policy = "Operations.Write")]
    public IActionResult Complete(Guid id, [FromBody] VesselVisitExecutionCompleteRequest request,
        [FromServices] ILogger<VesselVisitExecutionsController> logger)
    {
        var existing = _store.Get(id);
        if (existing is null) return NotFound();

        var isAdmin = User?.IsInRole("admin") ?? false;
        if (string.Equals(existing.Status, "Completed", StringComparison.OrdinalIgnoreCase) && !isAdmin)
        {
            return BadRequest(new { message = "VVE is already completed and read-only (admin only)." });
        }

        if (request.ActualUnberthTime == default)
        {
            ModelState.AddModelError(nameof(request.ActualUnberthTime), "Actual unberth time is required.");
            return ValidationProblem(ModelState);
        }

        if (request.ActualPortDeparture == default)
        {
            ModelState.AddModelError(nameof(request.ActualPortDeparture), "Actual port departure time is required.");
            return ValidationProblem(ModelState);
        }

        if (request.ActualPortDeparture < request.ActualUnberthTime)
        {
            ModelState.AddModelError(nameof(request.ActualPortDeparture),
                "Port departure time cannot be before unberth time.");
            return ValidationProblem(ModelState);
        }

        // TODO: integrate with cargo operation status to enforce completion prerequisite (US 4.1.11)

        existing.ActualUnberthTime = request.ActualUnberthTime;
        existing.ActualPortDeparture = request.ActualPortDeparture;
        existing.ActualDeparture = request.ActualPortDeparture;
        existing.Status = "Completed";

        _store.Update(id, existing);

        var user = User?.Identity?.Name ?? "unknown";
        logger.LogInformation(
            "VVE {VveId} completed by {User} at {Time}. Unberth={Unberth}, PortDeparture={Departure}",
            existing.VveId, user, DateTimeOffset.UtcNow, request.ActualUnberthTime, request.ActualPortDeparture);

        return Ok(MapToSummary(existing));
    }

    private static VesselVisitExecutionSummaryDto MapToSummary(VesselVisitExecution entity)
    {
        double? DurationInMinutes(DateTimeOffset? start, DateTimeOffset? end)
        {
            if (!start.HasValue || !end.HasValue) return null;
            return (end.Value - start.Value).TotalMinutes;
        }

        var summary = new VesselVisitExecutionSummaryDto
        {
            Id = entity.Id,
            VveId = entity.VveId,
            VvnId = entity.VvnId,
            VesselId = entity.VesselId,
            VesselName = entity.VesselName,
            CreatedBy = entity.CreatedBy,
            CreatedAt = entity.CreatedAt,
            ActualArrival = entity.ActualArrival,
            ActualBerthTime = entity.ActualBerthTime,
            ActualUnberthTime = entity.ActualUnberthTime,
            ActualPortDeparture = entity.ActualPortDeparture ?? entity.ActualDeparture,
            Status = entity.Status,
            TotalTurnaroundMinutes = DurationInMinutes(entity.ActualArrival, entity.ActualPortDeparture ?? entity.ActualDeparture),
            BerthOccupancyMinutes = DurationInMinutes(entity.ActualBerthTime, entity.ActualUnberthTime ?? entity.ActualDeparture),
            WaitingForBerthMinutes = DurationInMinutes(entity.ActualArrival, entity.ActualBerthTime)
        };

        // Delays vs planned can be populated once planned data is available
        summary.ArrivalDelayMinutes = null;
        summary.DepartureDelayMinutes = null;
        summary.OperationsDelayMinutes = null;

        return summary;
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Policy = "Operations.Write")]
    public IActionResult Delete(Guid id)
    {
        var existing = _store.Get(id);
        var isAdmin = User?.IsInRole("admin") ?? false;
        if (existing is not null &&
            string.Equals(existing.Status, "Completed", StringComparison.OrdinalIgnoreCase) &&
            !isAdmin)
        {
            return BadRequest(new { message = "Completed VVEs can only be deleted by admin users." });
        }

        var deleted = _store.Delete(id);
        return deleted ? NoContent() : NotFound();
    }
}
