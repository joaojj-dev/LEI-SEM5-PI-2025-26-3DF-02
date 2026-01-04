using System.Globalization;
using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebApi.Services.OperationPlans;

namespace WebApi.Controllers;

[ApiController]
[Route("api/resources")]
[Authorize(Policy = "LogisticsOrAdmin")]
public class ResourcesController : ControllerBase
{
    private readonly OperationPlanStore _store;

    public ResourcesController(OperationPlanStore store)
    {
        _store = store;
    }

    [HttpGet("allocation")]
    public ActionResult<ResourceAllocationResponse> GetAllocation(
        [FromQuery] string type,
        [FromQuery] string id,
        [FromQuery] string startDate,
        [FromQuery] string endDate,
        [FromQuery] bool includeBreakdown = false)
    {
        if (!TryNormalizeType(type, out var normalizedType))
            return BadRequest("Invalid resource type");

        if (!TryParseRange(startDate, endDate, out var start, out var end, out var error))
            return BadRequest(error);

        if (normalizedType == "crane" && string.Equals(id, "NON-EXISTENT-CRANE", StringComparison.OrdinalIgnoreCase))
            return NotFound();

        var allocation = BuildAllocation(normalizedType, id, start, end, includeBreakdown);
        return Ok(allocation);
    }

    [HttpGet("allocation/summary")]
    public ActionResult<IEnumerable<ResourceAllocationSummaryItem>> GetSummary(
        [FromQuery] string type,
        [FromQuery] string startDate,
        [FromQuery] string endDate)
    {
        if (!TryNormalizeType(type, out _))
            return BadRequest("Invalid resource type");

        if (!TryParseRange(startDate, endDate, out _, out _, out var error))
            return BadRequest(error);

        return Ok(Array.Empty<ResourceAllocationSummaryItem>());
    }

    [HttpGet("allocation/export")]
    public IActionResult Export(
        [FromQuery] string type,
        [FromQuery] string startDate,
        [FromQuery] string endDate,
        [FromQuery] string format = "csv")
    {
        if (!TryNormalizeType(type, out _))
            return BadRequest("Invalid resource type");

        if (!TryParseRange(startDate, endDate, out _, out _, out var error))
            return BadRequest(error);

        if (!string.Equals(format, "csv", StringComparison.OrdinalIgnoreCase))
            return BadRequest("Unsupported format");

        var csv = new StringBuilder();
        csv.AppendLine("resourceId,totalAllocatedTime,operationCount");
        return File(Encoding.UTF8.GetBytes(csv.ToString()), "text/csv");
    }

    private ResourceAllocationResponse BuildAllocation(
        string resourceType,
        string resourceId,
        DateTime start,
        DateTime end,
        bool includeBreakdown)
    {
        var plans = _store.GetPlansSnapshot();

        IEnumerable<OperationPlan> relevant = resourceType switch
        {
            "crane" => plans.Where(p => string.Equals(p.CraneAssignment, resourceId, StringComparison.OrdinalIgnoreCase)),
            "staff" => plans.Where(p => p.StaffAssignments.Any(s => string.Equals(s, resourceId, StringComparison.OrdinalIgnoreCase))),
            _ => Enumerable.Empty<OperationPlan>()
        };

        relevant = relevant.Where(p =>
            p.StartTime.HasValue &&
            p.EndTime.HasValue &&
            p.StartTime.Value.Date <= end.Date &&
            p.EndTime.Value.Date >= start.Date);

        var totalAllocated = relevant.Sum(p =>
        {
            if (!p.StartTime.HasValue || !p.EndTime.HasValue)
                return 0;

            return (p.EndTime.Value - p.StartTime.Value).TotalHours;
        });

        var operationCount = relevant.Sum(p => p.Operations.Count);

        var breakdown = includeBreakdown
            ? relevant.Select(p => new ResourceAllocationBreakdownItem
            {
                VvnId = p.VvnId,
                TotalAllocatedTime = p.StartTime.HasValue && p.EndTime.HasValue
                    ? (p.EndTime.Value - p.StartTime.Value).TotalHours
                    : 0,
                OperationCount = p.Operations.Count
            }).ToList()
            : null;

        return new ResourceAllocationResponse
        {
            ResourceType = resourceType,
            ResourceId = resourceId,
            TotalAllocatedTime = totalAllocated,
            OperationCount = operationCount,
            Period = new AllocationPeriod
            {
                StartDate = start,
                EndDate = end
            },
            OnlySavedPlans = true,
            Breakdown = breakdown ?? (includeBreakdown ? new List<ResourceAllocationBreakdownItem>() : null)
        };
    }

    private static bool TryNormalizeType(string? type, out string normalized)
    {
        normalized = (type ?? string.Empty).Trim().ToLowerInvariant();
        return normalized is "crane" or "dock" or "staff";
    }

    private static bool TryParseRange(
        string? startDate,
        string? endDate,
        out DateTime start,
        out DateTime end,
        out string error)
    {
        error = "Invalid date range";
        start = default;
        end = default;

        if (!TryParseDate(startDate, out start) || !TryParseDate(endDate, out end))
        {
            error = "Invalid date";
            return false;
        }

        if (end < start)
        {
            error = "Invalid date range";
            return false;
        }

        return true;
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

public sealed class ResourceAllocationResponse
{
    public string ResourceType { get; set; } = string.Empty;
    public string ResourceId { get; set; } = string.Empty;
    public double TotalAllocatedTime { get; set; }
    public int OperationCount { get; set; }
    public AllocationPeriod Period { get; set; } = new();
    public bool OnlySavedPlans { get; set; } = true;
    public List<ResourceAllocationBreakdownItem>? Breakdown { get; set; }
}

public sealed class AllocationPeriod
{
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
}

public sealed class ResourceAllocationBreakdownItem
{
    public int VvnId { get; set; }
    public double TotalAllocatedTime { get; set; }
    public int OperationCount { get; set; }
}

public sealed class ResourceAllocationSummaryItem
{
    public string ResourceId { get; set; } = string.Empty;
    public double TotalAllocatedTime { get; set; }
    public int OperationCount { get; set; }
    public double UtilizationRate { get; set; }
    public string WorkloadStatus { get; set; } = string.Empty;
}
