namespace OEM.Backend.Models;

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

public class RegeneratePlansRequest
{
    public string TargetDate { get; set; } = string.Empty;
    public string? Algorithm { get; set; }
    public int? TimeLimitSeconds { get; set; }
    public string? CreatedBy { get; set; }
    public GeneticParametersDto? GeneticParameters { get; set; }
}

public class GeneticParametersDto
{
    public int PopulationSize { get; set; }
    public int Generations { get; set; }
    public double MutationRate { get; set; }
    public double CrossoverRate { get; set; }
    public int TimeBudgetSeconds { get; set; }
    public string? Mode { get; set; }
}

public class PlanningResultDto
{
    public string? PlanId { get; set; }
    public string? Algorithm { get; set; }
    public string? Message { get; set; }
    public string? Status { get; set; }
    public bool? IsFeasible { get; set; }
    public List<ScheduledTaskDto> Schedule { get; set; } = new();
}

public class ScheduledTaskDto
{
    public int TaskId { get; set; }
    public int NotificationId { get; set; }
    public int VesselId { get; set; }
    public string VesselName { get; set; } = string.Empty;
    public int DockId { get; set; }
    public string CraneId { get; set; } = string.Empty;
    public string StaffId { get; set; } = string.Empty;
    public int StorageAreaId { get; set; }
    public string StartTime { get; set; } = string.Empty;
    public string EndTime { get; set; } = string.Empty;
    public string OperationType { get; set; } = string.Empty;
    public double DelayMinutes { get; set; }
    public int? NumCranesUsed { get; set; }
    public bool? IsMultiCrane { get; set; }
}
