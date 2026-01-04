using System;
using System.Collections.Generic;
using System.Linq;

namespace WebApi.Services.OperationPlans;

public sealed class OperationPlanStore
{
    private readonly object _lock = new();
    private readonly Dictionary<int, OperationPlan> _plans = new();
    private readonly List<RegenerationHistoryEntry> _history = new();

    public void Clear()
    {
        lock (_lock)
        {
            _plans.Clear();
            _history.Clear();
        }
    }

    public OperationPlan? GetPlan(int vvnId)
    {
        lock (_lock)
        {
            return _plans.TryGetValue(vvnId, out var plan) ? plan : null;
        }
    }

    public IReadOnlyList<OperationPlan> GetPlansSnapshot()
    {
        lock (_lock)
        {
            return _plans.Values.ToList();
        }
    }

    public OperationPlan SavePlan(OperationPlan plan)
    {
        lock (_lock)
        {
            _plans[plan.VvnId] = plan;
            return plan;
        }
    }

    public bool RemovePlan(int vvnId)
    {
        lock (_lock)
        {
            return _plans.Remove(vvnId);
        }
    }

    public IReadOnlyList<RegenerationHistoryEntry> GetHistorySnapshot()
    {
        lock (_lock)
        {
            return _history.ToList();
        }
    }

    public void AddHistory(RegenerationHistoryEntry entry)
    {
        lock (_lock)
        {
            _history.Insert(0, entry);
        }
    }
}

public sealed class OperationPlan
{
    public string Id { get; set; } = string.Empty;
    public int VvnId { get; set; }
    public string? CraneAssignment { get; set; }
    public DateTime? StartTime { get; set; }
    public DateTime? EndTime { get; set; }
    public List<string> StaffAssignments { get; set; } = new();
    public List<OperationPlanOperation> Operations { get; set; } = new();
    public int Version { get; set; } = 1;
    public string? Algorithm { get; set; }
    public string? CreatedBy { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public List<ChangeLogEntry> ChangeLogs { get; set; } = new();
}

public sealed class OperationPlanOperation
{
    public string? OperationType { get; set; }
    public string? ContainerId { get; set; }
    public DateTime? ScheduledStartTime { get; set; }
    public DateTime? ScheduledEndTime { get; set; }
}

public sealed class ChangeLogEntry
{
    public string Author { get; set; } = string.Empty;
    public string ReasonForChange { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; }
    public List<string> ChangedFields { get; set; } = new();
}

public sealed class RegenerationHistoryEntry
{
    public DateTime Date { get; set; }
    public string Algorithm { get; set; } = string.Empty;
    public string Author { get; set; } = string.Empty;
    public int PlansGenerated { get; set; }
}
