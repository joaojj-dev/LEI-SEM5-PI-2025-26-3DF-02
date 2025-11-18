namespace Planning.WebApi.Models;

public class PlanningResponse
{
    public string? PlanId { get; set; }
    public DateTime? GeneratedAt { get; set; }
    public string Status { get; set; } = default!;
    public string? Message { get; set; }
    public double? TotalDelay { get; set; }
    public List<ScheduledTaskDetail> Schedule { get; set; } = new();

    /// <summary>
    /// Indicates which strategy was used: "single-crane" or "multi-crane"
    /// </summary>
    public string? StrategyUsed { get; set; }

    /// <summary>
    /// Total crane-hours used in this schedule
    /// </summary>
    public double? TotalCraneHours { get; set; }

    /// <summary>
    /// Number of time windows where multiple cranes were used simultaneously
    /// </summary>
    public int? MultiCraneWindowsCount { get; set; }

    /// <summary>
    /// Details about multi-crane usage periods
    /// </summary>
    public List<MultiCraneUsage>? MultiCraneUsages { get; set; }

    /// <summary>
    /// Comparison data between strategies (only present when CompareStrategies = true)
    /// </summary>
    public StrategyComparison? Comparison { get; set; }
}

public class ScheduledTaskDetail
{
    public string TaskId { get; set; } = default!;
    public int VesselId { get; set; }
    public int DockId { get; set; }
    public string CraneId { get; set; } = default!;
    public string StaffId { get; set; } = default!;
    public string StartTime { get; set; } = default!;
    public string EndTime { get; set; } = default!;
    public string OperationType { get; set; } = default!;

    /// <summary>
    /// Additional cranes used for this task (empty for single-crane tasks)
    /// </summary>
    public List<string>? AdditionalCranes { get; set; }
}

public class MultiCraneUsage
{
    public int VesselId { get; set; }
    public string StartTime { get; set; } = default!;
    public string EndTime { get; set; } = default!;
    public List<string> CraneIds { get; set; } = new();
    public string Reason { get; set; } = default!;
}

public class StrategyComparison
{
    public StrategyMetrics SingleCrane { get; set; } = new();
    public StrategyMetrics MultiCrane { get; set; } = new();
    public string Recommendation { get; set; } = default!;
}

public class StrategyMetrics
{
    public double TotalDelay { get; set; }
    public double TotalCraneHours { get; set; }
    public int TasksCount { get; set; }
    public int MultiCraneWindowsCount { get; set; }
    public double AverageDelayPerVessel { get; set; }
}