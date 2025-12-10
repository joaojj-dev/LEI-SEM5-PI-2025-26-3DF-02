namespace OEM.Backend.Models;

public class VesselVisitExecutionRequest
{
    public int VvnId { get; set; } // Reference to Vessel Visit Notification (REQUIRED)
    public string VesselId { get; set; } = string.Empty;
    public string VesselName { get; set; } = string.Empty;
    public DateTimeOffset ActualArrival { get; set; }
    public DateTimeOffset? ActualBerthTime { get; set; }
    public DateTimeOffset? ActualUnberthTime { get; set; }
    public DateTimeOffset? ActualPortDeparture { get; set; }
    public DateTimeOffset? ActualDeparture { get; set; }
    public string Berth { get; set; } = string.Empty;
    public string? CraneIds { get; set; }
    public string? StaffIds { get; set; }
    public string? Notes { get; set; }
}

public class VesselVisitExecutionUpdateRequest
{
    public string? VesselId { get; set; }
    public string? VesselName { get; set; }
    public DateTimeOffset? ActualArrival { get; set; }
    public DateTimeOffset? ActualBerthTime { get; set; }
    public DateTimeOffset? ActualUnberthTime { get; set; }
    public DateTimeOffset? ActualPortDeparture { get; set; }
    public DateTimeOffset? ActualDeparture { get; set; }
    public string? Berth { get; set; }
    public string? CraneIds { get; set; }
    public string? StaffIds { get; set; }
    public string? Notes { get; set; }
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
