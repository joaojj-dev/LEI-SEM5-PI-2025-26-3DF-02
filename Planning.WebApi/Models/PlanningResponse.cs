namespace Planning.WebApi.Models;

public class PlanningResponse
{
    public string? PlanId { get; set; }
    public DateTime? GeneratedAt { get; set; }
    public string Status { get; set; } = default!;
    public string? Message { get; set; }
    public double? TotalDelay { get; set; }
    public List<ScheduledTaskDetail> Schedule { get; set; } = new();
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
}