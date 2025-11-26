namespace Planning.WebApi.Models;

public class PlanningResponse
{
    public string? PlanId { get; set; }
    public DateTime? GeneratedAt { get; set; }
    public string Status { get; set; } = default!;
    public string? Message { get; set; }
    public double? TotalDelay { get; set; }
    public List<ScheduledTaskDetail> Schedule { get; set; } = new();
    public List<string> Warnings { get; set; } = new();
    public bool IsFeasible { get; set; } = true;

    /// <summary>
    /// Algorithm used for scheduling
    /// </summary>
    public string? Algorithm { get; set; }

    /// <summary>
    /// Computation time in seconds
    /// </summary>
    public double? ComputationTimeSeconds { get; set; }

    /// <summary>
    /// Strategy used: single_crane or multi_crane (US 3.4.5)
    /// </summary>
    public string? StrategyUsed { get; set; }

    /// <summary>
    /// Whether multi-crane strategy was needed (US 3.4.5)
    /// </summary>
    public bool? MultiCraneNeeded { get; set; }

    /// <summary>
    /// Detailed metrics comparing single-crane vs multi-crane strategies (US 3.4.5)
    /// </summary>
    public object? Metrics { get; set; }
}

public class ScheduledTaskDetail
{
    public int TaskId { get; set; }
    public int NotificationId { get; set; }
    public int VesselId { get; set; }
    public string VesselName { get; set; } = default!;
    public int DockId { get; set; }
    public string CraneId { get; set; } = default!;
    public string StaffId { get; set; } = default!;
    public int StorageAreaId { get; set; }
    public string StartTime { get; set; } = default!;
    public string EndTime { get; set; } = default!;
    public string OperationType { get; set; } = default!;
    public double DelayMinutes { get; set; }

    /// <summary>
    /// Number of cranes used for this operation (US 3.4.5)
    /// </summary>
    public int? NumCranesUsed { get; set; }

    /// <summary>
    /// Whether this operation uses multiple cranes (US 3.4.5)
    /// </summary>
    public bool? IsMultiCrane { get; set; }
}