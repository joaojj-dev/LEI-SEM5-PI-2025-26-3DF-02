namespace OEM.Backend.Models;

public class VesselVisitExecutionRequest
{
    public int VvnId { get; set; } // Reference to Vessel Visit Notification (REQUIRED)
    public string VesselId { get; set; } = string.Empty;
    public string VesselName { get; set; } = string.Empty;
    public DateTimeOffset? PlannedArrival { get; set; }
    public DateTimeOffset? PlannedDeparture { get; set; }
    public DateTimeOffset ActualArrival { get; set; }
    public DateTimeOffset? ActualBerthTime { get; set; }
    public DateTimeOffset? ActualUnberthTime { get; set; }
    public DateTimeOffset? ActualPortDeparture { get; set; }
    public DateTimeOffset? ActualDeparture { get; set; }
    public string Berth { get; set; } = string.Empty;
    public DateTimeOffset? BerthTime { get; set; }
    public string? CraneIds { get; set; }
    public string? StaffIds { get; set; }
    public string? Notes { get; set; }
}

public class VesselVisitExecutionUpdateRequest
{
    public string? VesselId { get; set; }
    public string? VesselName { get; set; }
    public DateTimeOffset? PlannedArrival { get; set; }
    public DateTimeOffset? PlannedDeparture { get; set; }
    public DateTimeOffset? ActualArrival { get; set; }
    public DateTimeOffset? ActualBerthTime { get; set; }
    public DateTimeOffset? ActualUnberthTime { get; set; }
    public DateTimeOffset? ActualPortDeparture { get; set; }
    public DateTimeOffset? ActualDeparture { get; set; }
    public string? Berth { get; set; }
    public DateTimeOffset? BerthTime { get; set; }
    public string? CraneIds { get; set; }
    public string? StaffIds { get; set; }
    public string? Notes { get; set; }
    public List<ExecutedOperationRequest>? ExecutedOperations { get; set; }
}

public class VesselVisitExecutionCompleteRequest
{
    public DateTimeOffset ActualUnberthTime { get; set; }
    public DateTimeOffset ActualPortDeparture { get; set; }
}

public class VesselVisitExecutionSummaryDto
{
    public Guid Id { get; set; }
    public string VveId { get; set; } = string.Empty;
    public int VvnId { get; set; }
    public string VesselId { get; set; } = string.Empty;
    public string VesselName { get; set; } = string.Empty;
    public string CreatedBy { get; set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset ActualArrival { get; set; }
    public DateTimeOffset? ActualBerthTime { get; set; }
    public DateTimeOffset? ActualUnberthTime { get; set; }
    public DateTimeOffset? ActualPortDeparture { get; set; }
    public string Status { get; set; } = string.Empty;

    public double? TotalTurnaroundMinutes { get; set; }
    public double? BerthOccupancyMinutes { get; set; }
    public double? WaitingForBerthMinutes { get; set; }
    public double? ArrivalDelayMinutes { get; set; }
    public double? DepartureDelayMinutes { get; set; }
    public double? OperationsDelayMinutes { get; set; }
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
