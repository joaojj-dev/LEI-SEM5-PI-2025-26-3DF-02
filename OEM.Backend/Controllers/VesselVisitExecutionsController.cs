using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OEM.Backend.Models;
using OEM.Backend.Services;
using System.Text.Json;

namespace OEM.Backend.Controllers;

[ApiController]
[Route("api/vessel-visit-executions")]
public class VesselVisitExecutionsController : ControllerBase
{
    private readonly IEntityStore<VesselVisitExecution> _store;
    private readonly IEntityStore<OperationPlan> _plans;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IConfiguration _configuration;
    private readonly ILogger<VesselVisitExecutionsController> _logger;

    public VesselVisitExecutionsController(
        IEntityStore<VesselVisitExecution> store,
        IEntityStore<OperationPlan> plans,
        IHttpClientFactory httpClientFactory,
        IConfiguration configuration,
        ILogger<VesselVisitExecutionsController> logger)
    {
        _store = store;
        _plans = plans;
        _httpClientFactory = httpClientFactory;
        _configuration = configuration;
        _logger = logger;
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
                (!string.IsNullOrWhiteSpace(v.VesselId) && v.VesselId.Contains(term, StringComparison.OrdinalIgnoreCase)) ||
                (!string.IsNullOrWhiteSpace(v.VesselName) && v.VesselName.Contains(term, StringComparison.OrdinalIgnoreCase)));
        }

        if (!string.IsNullOrWhiteSpace(status))
        {
            var normalizedStatus = status.Trim();
            vvEs = vvEs.Where(v => v.Status.Equals(normalizedStatus, StringComparison.OrdinalIgnoreCase));
        }

        var summaries = vvEs
            .OrderByDescending(v => v.ActualArrival)
            .Select(MapToSummary);

        return Ok(summaries);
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
            PlannedArrival = null,
            PlannedDeparture = null,
            ActualArrival = request.ActualArrival,
            ActualBerthTime = request.ActualBerthTime,
            ActualUnberthTime = request.ActualUnberthTime,
            ActualPortDeparture = request.ActualPortDeparture,
            ActualDeparture = request.ActualPortDeparture ?? request.ActualDeparture,
            Berth = request.Berth.Trim(),
            BerthTime = request.BerthTime,
            CraneIds = request.CraneIds,
            StaffIds = request.StaffIds,
            CreatedBy = userId,
            CreatedAt = DateTimeOffset.UtcNow,
            Status = "In Progress",
            Notes = request.Notes
        };

        // Try to enrich with planned ETA/ETD from VVN for delay metrics
        PopulatePlannedTimesFromVvn(request.VvnId, entity);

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
        existing.ActualBerthTime = request.ActualBerthTime ?? existing.ActualBerthTime;
        existing.ActualUnberthTime = request.ActualUnberthTime ?? existing.ActualUnberthTime;
        existing.ActualPortDeparture = request.ActualPortDeparture ?? existing.ActualPortDeparture;
        existing.ActualDeparture = request.ActualDeparture ?? existing.ActualDeparture ?? existing.ActualPortDeparture;

        // US 4.1.8: Track berth time updates
        existing.BerthTime = request.BerthTime ?? existing.BerthTime;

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
    
    private static VesselVisitExecutionSummaryDto MapToSummary(VesselVisitExecution vve)
    {
        double? MinutesBetween(DateTimeOffset? start, DateTimeOffset? end) =>
            start.HasValue && end.HasValue ? (end.Value - start.Value).TotalMinutes : null;

        return new VesselVisitExecutionSummaryDto
        {
            Id = vve.Id,
            VveId = vve.VveId,
            VvnId = vve.VvnId,
            VesselId = vve.VesselId,
            VesselName = vve.VesselName,
            CreatedBy = vve.CreatedBy,
            CreatedAt = vve.CreatedAt,
            ActualArrival = vve.ActualArrival,
            ActualBerthTime = vve.ActualBerthTime ?? vve.BerthTime,
            ActualUnberthTime = vve.ActualUnberthTime,
            ActualPortDeparture = vve.ActualPortDeparture ?? vve.ActualDeparture,
            Status = vve.Status,
            TotalTurnaroundMinutes = MinutesBetween(vve.ActualArrival, vve.ActualPortDeparture ?? vve.ActualDeparture),
            BerthOccupancyMinutes = MinutesBetween(vve.ActualBerthTime ?? vve.BerthTime, vve.ActualUnberthTime),
            WaitingForBerthMinutes = MinutesBetween(vve.ActualArrival, vve.ActualBerthTime ?? vve.BerthTime),
            ArrivalDelayMinutes = MinutesBetween(vve.PlannedArrival, vve.ActualArrival),
            DepartureDelayMinutes = MinutesBetween(vve.PlannedDeparture, vve.ActualPortDeparture ?? vve.ActualDeparture),
            OperationsDelayMinutes = CalculateOperationsDelay(vve.ExecutedOperations)
        };
    }

    private static double? CalculateOperationsDelay(IEnumerable<ExecutedOperation>? ops)
    {
        if (ops == null) return null;

        // Prefer explicit delay minutes; fall back to planned vs actual end differences
        var delays = new List<double>();

        foreach (var op in ops)
        {
            if (op.DelayMinutes.HasValue)
            {
                delays.Add(op.DelayMinutes.Value);
                continue;
            }

            var plannedEnd = op.PlannedEndTime;
            var actualEnd = op.ActualEndTime;
            if (plannedEnd.HasValue && actualEnd.HasValue)
            {
                delays.Add((actualEnd.Value - plannedEnd.Value).TotalMinutes);
            }
        }

        if (delays.Count == 0) return null;
        var avg = delays.Average();
        return Math.Round(avg, 1);
    }

    private void PopulatePlannedTimesFromVvn(int vvnId, VesselVisitExecution entity)
    {
        try
        {
            var vvn = FetchVvn(vvnId);
            if (vvn != null)
            {
                entity.PlannedArrival = vvn.EstimatedArrival;
                entity.PlannedDeparture = vvn.EstimatedDeparture;
            }
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Failed to enrich VVE {VveId} with planned times from VVN {VvnId}", entity.VveId, vvnId);
        }
    }

    private VvnDetailDto? FetchVvn(int vvnId)
    {
        var webApiUrl = _configuration["ExternalApis:VesselVisitService"]?.TrimEnd('/')
                         ?? "http://localhost:5005/api/VesselVisitNotification";
        var client = _httpClientFactory.CreateClient();

        var token = Request.Headers["Authorization"].FirstOrDefault()?.Replace("Bearer ", "");
        if (!string.IsNullOrWhiteSpace(token))
        {
            client.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", token);
        }

        var response = client.GetAsync($"{webApiUrl}/{vvnId}").GetAwaiter().GetResult();
        if (!response.IsSuccessStatusCode) return null;

        var json = response.Content.ReadAsStringAsync().GetAwaiter().GetResult();
        return JsonSerializer.Deserialize<VvnDetailDto>(json, new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        });
    }
}

public class VvnDetailDto
{
    public int Id { get; set; }
    public int VesselId { get; set; }
    public string VesselName { get; set; } = string.Empty;
    public DateTimeOffset EstimatedArrival { get; set; }
    public DateTimeOffset EstimatedDeparture { get; set; }
    public string Status { get; set; } = string.Empty;
}
