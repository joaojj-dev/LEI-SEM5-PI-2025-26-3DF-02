using System.Globalization;
using DataModel.Repository;
using Domain.Model.VesselVisitNotification;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebApi.Services.OperationPlans;

namespace WebApi.Controllers;

[ApiController]
[Route("api/OperationPlans")]
[Authorize(Policy = "LogisticsOrAdmin")]
public class OperationPlansController : ControllerBase
{
    private static readonly HashSet<string> SupportedAlgorithms = new(StringComparer.OrdinalIgnoreCase)
    {
        "FCFS",
        "Priority",
        "ShortestJob",
        "RoundRobin"
    };

    private readonly AbsanteeContext _db;
    private readonly OperationPlanStore _store;
    private readonly ILogger<OperationPlansController> _logger;

    public OperationPlansController(AbsanteeContext db, OperationPlanStore store, ILogger<OperationPlansController> logger)
    {
        _db = db;
        _store = store;
        _logger = logger;
    }

    [HttpPost]
    public async Task<ActionResult<OperationPlan>> Create([FromBody] OperationPlanCreateRequest request)
    {
        if (!await _db.VesselVisitNotifications.AnyAsync(v => v.Id == request.VvnId))
            return NotFound();

        if (request.StartTime.HasValue && request.EndTime.HasValue && request.EndTime <= request.StartTime)
            return BadRequest("End time must be after start time");

        var plan = new OperationPlan
        {
            Id = Guid.NewGuid().ToString("N"),
            VvnId = request.VvnId,
            CraneAssignment = request.CraneAssignment,
            StartTime = request.StartTime,
            EndTime = request.EndTime,
            StaffAssignments = request.StaffAssignments ?? new List<string>(),
            Operations = (request.Operations ?? new List<OperationPlanOperationRequest>())
                .Select(op => new OperationPlanOperation
                {
                    OperationType = op.OperationType,
                    ContainerId = op.ContainerId,
                    ScheduledStartTime = op.ScheduledStartTime,
                    ScheduledEndTime = op.ScheduledEndTime
                }).ToList(),
            Version = 1,
            CreatedAt = DateTime.UtcNow
        };

        _store.SavePlan(plan);
        return CreatedAtAction(nameof(GetByVvnId), new { vvnId = plan.VvnId }, plan);
    }

    [HttpGet("{vvnId:int}")]
    public ActionResult<OperationPlan> GetByVvnId(int vvnId)
    {
        var plan = _store.GetPlan(vvnId);
        return plan == null ? NotFound() : Ok(plan);
    }

    [HttpPut("{vvnId:int}")]
    public async Task<ActionResult<OperationPlan>> Update(
        int vvnId,
        [FromBody] OperationPlanUpdateRequest request,
        [FromQuery] bool force = false)
    {
        if (!await _db.VesselVisitNotifications.AnyAsync(v => v.Id == vvnId))
            return NotFound();

        var plan = _store.GetPlan(vvnId);
        if (plan == null)
            return NotFound();

        if (string.IsNullOrWhiteSpace(request.ReasonForChange))
            return BadRequest("Reason for change is required");

        if (string.IsNullOrWhiteSpace(request.Author))
            return BadRequest("Author is required");

        var newCrane = request.CraneAssignment ?? plan.CraneAssignment;
        var newStart = request.StartTime ?? plan.StartTime;
        var newEnd = request.EndTime ?? plan.EndTime;

        if (newStart.HasValue && newEnd.HasValue && newEnd <= newStart)
            return BadRequest("Start time must be before end time");

        var conflicts = FindConflicts(vvnId, newCrane, newStart, newEnd);
        if (conflicts.Count > 0 && !(force || request.AcknowledgeConflicts))
            return Conflict(new { inconsistencies = conflicts });

        var changedFields = new List<string>();

        if (request.CraneAssignment != null && request.CraneAssignment != plan.CraneAssignment)
        {
            plan.CraneAssignment = request.CraneAssignment;
            changedFields.Add("craneAssignment");
        }

        if (request.StartTime.HasValue && request.StartTime != plan.StartTime)
        {
            plan.StartTime = request.StartTime;
            changedFields.Add("startTime");
        }

        if (request.EndTime.HasValue && request.EndTime != plan.EndTime)
        {
            plan.EndTime = request.EndTime;
            changedFields.Add("endTime");
        }

        if (request.StaffAssignments != null)
        {
            plan.StaffAssignments = request.StaffAssignments;
            changedFields.Add("staffAssignments");
        }

        plan.Version += 1;
        plan.ChangeLogs.Add(new ChangeLogEntry
        {
            Author = request.Author,
            ReasonForChange = request.ReasonForChange,
            Timestamp = DateTime.UtcNow,
            ChangedFields = changedFields
        });

        _store.SavePlan(plan);
        return Ok(plan);
    }

    [HttpPost("{vvnId:int}/validate")]
    public async Task<ActionResult<ValidationResponse>> Validate(int vvnId, [FromBody] OperationPlanUpdateRequest request)
    {
        if (!await _db.VesselVisitNotifications.AnyAsync(v => v.Id == vvnId))
            return NotFound();

        var plan = _store.GetPlan(vvnId);
        if (plan == null)
            return NotFound();

        var newCrane = request.CraneAssignment ?? plan.CraneAssignment;
        var newStart = request.StartTime ?? plan.StartTime;
        var newEnd = request.EndTime ?? plan.EndTime;

        var conflicts = FindConflicts(vvnId, newCrane, newStart, newEnd);

        return Ok(new ValidationResponse
        {
            IsValid = conflicts.Count == 0,
            Inconsistencies = conflicts,
            Warnings = new List<string>(),
            CanProceedWithForce = true
        });
    }

    [HttpGet("{vvnId:int}/change-logs")]
    public ActionResult<IEnumerable<ChangeLogEntry>> GetChangeLogs(int vvnId)
    {
        var plan = _store.GetPlan(vvnId);
        if (plan == null)
            return NotFound();

        var ordered = plan.ChangeLogs.OrderBy(log => log.Timestamp).ToList();
        return Ok(ordered);
    }

    [HttpGet("missing")]
    public async Task<ActionResult<IEnumerable<MissingPlanItem>>> GetMissingPlans([FromQuery] string? date)
    {
        DateTime? filterDate = null;
        if (!string.IsNullOrWhiteSpace(date))
        {
            if (!TryParseDate(date, out var parsed))
                return BadRequest("Invalid date");

            filterDate = parsed.Date;
        }

        var approved = await GetApprovedVvnsAsync();
        if (filterDate.HasValue)
            approved = approved.Where(v => v.ExpectedArrival.Date == filterDate.Value).ToList();

        var existingPlanIds = new HashSet<int>(_store.GetPlansSnapshot().Select(p => p.VvnId));

        var missing = approved
            .Where(v => !existingPlanIds.Contains(v.Id))
            .OrderBy(v => v.ExpectedArrival)
            .ToList();

        return Ok(missing);
    }

    [HttpGet("check-existing")]
    public async Task<ActionResult<CheckExistingResponse>> CheckExisting([FromQuery] string date)
    {
        if (!TryParseDate(date, out var parsed))
            return BadRequest("Invalid date");

        var approved = await GetApprovedVvnsAsync();
        var filtered = approved.Where(v => v.ExpectedArrival.Date == parsed.Date).ToList();

        var existingPlanIds = new HashSet<int>(_store.GetPlansSnapshot().Select(p => p.VvnId));
        var existingPlansCount = filtered.Count(v => existingPlanIds.Contains(v.Id));

        return Ok(new CheckExistingResponse
        {
            ExistingPlansCount = existingPlansCount,
            TotalVVNsCount = filtered.Count,
            MissingPlansCount = filtered.Count - existingPlansCount
        });
    }

    [HttpPost("regenerate")]
    public async Task<ActionResult<RegeneratePlansResponse>> Regenerate([FromBody] RegeneratePlansRequest request)
    {
        if (!TryParseDate(request.Date, out var parsedDate))
            return BadRequest("Invalid date");

        if (!SupportedAlgorithms.Contains(request.Algorithm))
            return BadRequest("Invalid algorithm");

        var approved = await GetApprovedVvnsAsync();
        var targetVvns = approved.Where(v => v.ExpectedArrival.Date == parsedDate.Date).ToList();

        var existingPlanIds = new HashSet<int>(_store.GetPlansSnapshot().Select(p => p.VvnId));
        var existingPlansCount = targetVvns.Count(v => existingPlanIds.Contains(v.Id));

        if (existingPlansCount > 0 && !request.OverwriteExisting)
        {
            return Conflict(new
            {
                existingPlansCount,
                message = "Existing plans found; please confirm overwrite"
            });
        }

        var warnings = new List<string>();
        if (existingPlansCount > 0 && request.OverwriteExisting)
            warnings.Add("Existing plans were overwritten");

        var plansGenerated = 0;
        foreach (var vvn in targetVvns)
        {
            var plan = new OperationPlan
            {
                Id = Guid.NewGuid().ToString("N"),
                VvnId = vvn.Id,
                CraneAssignment = "CRANE-01",
                StartTime = vvn.ExpectedArrival,
                EndTime = vvn.ExpectedDeparture,
                StaffAssignments = new List<string>(),
                Operations = new List<OperationPlanOperation>(),
                Version = 1,
                Algorithm = request.Algorithm,
                CreatedBy = request.Author,
                CreatedAt = DateTime.UtcNow
            };

            _store.SavePlan(plan);
            plansGenerated += 1;
        }

        _store.AddHistory(new RegenerationHistoryEntry
        {
            Date = parsedDate.Date,
            Algorithm = request.Algorithm,
            Author = request.Author,
            PlansGenerated = plansGenerated
        });

        return Ok(new RegeneratePlansResponse
        {
            PlansGenerated = plansGenerated,
            Algorithm = request.Algorithm,
            Warnings = warnings
        });
    }

    [HttpGet("regeneration-history")]
    public ActionResult<IEnumerable<RegenerationHistoryEntry>> GetRegenerationHistory()
    {
        var history = _store.GetHistorySnapshot();
        return Ok(history);
    }

    private async Task<List<MissingPlanItem>> GetApprovedVvnsAsync()
    {
        var result = await (
            from vvn in _db.VesselVisitNotifications
            join vessel in _db.Vessels on vvn.VesselId equals vessel.Id
            join dock in _db.Docks on vvn.PreferredDockId equals dock.Id
            where vvn.Status == (int)NotificationStatus.Approved
            select new MissingPlanItem
            {
                Id = vvn.Id,
                VesselId = vvn.VesselId,
                VesselName = vessel.Name,
                ExpectedArrival = vvn.EstimatedArrival,
                ExpectedDeparture = vvn.EstimatedDeparture,
                Berth = dock.Name,
                Status = NotificationStatus.Approved.ToString()
            }).ToListAsync();

        return result;
    }

    private List<Inconsistency> FindConflicts(int vvnId, string? crane, DateTime? start, DateTime? end)
    {
        if (string.IsNullOrWhiteSpace(crane) || !start.HasValue || !end.HasValue)
            return new List<Inconsistency>();

        var conflicts = new List<Inconsistency>();
        foreach (var plan in _store.GetPlansSnapshot().Where(p => p.VvnId != vvnId))
        {
            if (!string.Equals(plan.CraneAssignment, crane, StringComparison.OrdinalIgnoreCase))
                continue;

            if (!plan.StartTime.HasValue || !plan.EndTime.HasValue)
                continue;

            if (start.Value < plan.EndTime.Value && end.Value > plan.StartTime.Value)
            {
                conflicts.Add(new Inconsistency
                {
                    Type = "RESOURCE_CONFLICT",
                    Message = "Crane assignment overlaps with another plan",
                    AffectedResources = new List<string> { crane },
                    RelatedVVNs = new List<int> { plan.VvnId }
                });
            }
        }

        return conflicts;
    }

    private static bool TryParseDate(string? value, out DateTime parsed)
    {
        return DateTime.TryParse(
            value,
            CultureInfo.InvariantCulture,
            DateTimeStyles.AssumeUniversal | DateTimeStyles.AdjustToUniversal,
            out parsed);
    }
}

public sealed class OperationPlanCreateRequest
{
    public int VvnId { get; set; }
    public string? CraneAssignment { get; set; }
    public DateTime? StartTime { get; set; }
    public DateTime? EndTime { get; set; }
    public List<string>? StaffAssignments { get; set; }
    public List<OperationPlanOperationRequest>? Operations { get; set; }
}

public sealed class OperationPlanOperationRequest
{
    public string? OperationType { get; set; }
    public string? ContainerId { get; set; }
    public DateTime? ScheduledStartTime { get; set; }
    public DateTime? ScheduledEndTime { get; set; }
}

public sealed class OperationPlanUpdateRequest
{
    public string? CraneAssignment { get; set; }
    public DateTime? StartTime { get; set; }
    public DateTime? EndTime { get; set; }
    public List<string>? StaffAssignments { get; set; }
    public string? ReasonForChange { get; set; }
    public string? Author { get; set; }
    public bool AcknowledgeConflicts { get; set; }
}

public sealed class RegeneratePlansRequest
{
    public string Date { get; set; } = string.Empty;
    public string Algorithm { get; set; } = string.Empty;
    public string Author { get; set; } = string.Empty;
    public bool OverwriteExisting { get; set; }
}

public sealed class RegeneratePlansResponse
{
    public int PlansGenerated { get; set; }
    public string Algorithm { get; set; } = string.Empty;
    public List<string> Warnings { get; set; } = new();
}

public sealed class CheckExistingResponse
{
    public int ExistingPlansCount { get; set; }
    public int TotalVVNsCount { get; set; }
    public int MissingPlansCount { get; set; }
}

public sealed class MissingPlanItem
{
    public int Id { get; set; }
    public int VesselId { get; set; }
    public string VesselName { get; set; } = string.Empty;
    public DateTime ExpectedArrival { get; set; }
    public DateTime ExpectedDeparture { get; set; }
    public string Berth { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
}

public sealed class Inconsistency
{
    public string Type { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public List<string> AffectedResources { get; set; } = new();
    public List<int> RelatedVVNs { get; set; } = new();
}

public sealed class ValidationResponse
{
    public bool IsValid { get; set; }
    public List<Inconsistency> Inconsistencies { get; set; } = new();
    public List<string> Warnings { get; set; } = new();
    public bool CanProceedWithForce { get; set; }
}
