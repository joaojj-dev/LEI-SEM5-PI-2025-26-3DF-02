namespace Planning.WebApi.Models;

public class PlanningResponse
{
    public string? PlanId { get; set; }
    public DateTime? GeneratedAt { get; set; }
    public string Status { get; set; } = "Success";
    public string? Message { get; set; }
    public bool IsFeasible { get; set; }
    public double TotalDelayMinutes { get; set; }
    public double? ComputationTimeSeconds { get; set; }
    public string Algorithm { get; set; } = string.Empty;
    public string? StrategyUsed { get; set; }
    public bool? MultiCraneNeeded { get; set; }
    public string? SelectionReason { get; set; }
    public SelectionMetrics? SelectionMetrics { get; set; }
    public SelectionPolicy? SelectionPolicy { get; set; }
    public List<ScheduledTaskDetail> Schedule { get; set; } = new();
    public List<string> Warnings { get; set; } = new();
    public PlanningMetrics? Metrics { get; set; }
    public List<ScheduledTaskDetail>? OriginalSchedule { get; set; }
}

public class SelectionMetrics
{
    public int Vessels { get; set; }
    public int Operations { get; set; }
    public int Cranes { get; set; }
    public int Staff { get; set; }
    public int StorageAreas { get; set; }
    public double Score { get; set; }
    public string? Scale { get; set; }
    public double TimeLimitSeconds { get; set; }
    public string? TimeClass { get; set; }
}

public class SelectionPolicy
{
    public SelectionWeights Weights { get; set; } = new();
    public int SmallMaxScore { get; set; }
    public int MediumMaxScore { get; set; }
    public int TightTimeLimitSeconds { get; set; }
    public int RelaxedTimeLimitSeconds { get; set; }
}

public class SelectionWeights
{
    public int Vessels { get; set; }
    public int Operations { get; set; }
    public int Cranes { get; set; }
}

public class PlanningMetrics
{
    public StrategyMetrics? SingleCrane { get; set; }
    public StrategyMetrics? MultiCrane { get; set; }
    public ComparisonMetrics? Comparison { get; set; }
}

public class StrategyMetrics
{
    public double TotalDelayMinutes { get; set; }
    public double CraneHours { get; set; }
    public int MultiCraneOperations { get; set; }
    public double ComputationTimeSeconds { get; set; }
}

public class ComparisonMetrics
{
    public double DelayReductionMinutes { get; set; }
    public double DelayReductionPercent { get; set; }
    public double CraneHoursIncrease { get; set; }
    public string? StrategyChosen { get; set; }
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
    public int? NumCranesUsed { get; set; }
    public bool? IsMultiCrane { get; set; }
}
