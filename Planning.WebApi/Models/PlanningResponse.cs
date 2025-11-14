namespace Planning.WebApi.Models;

public class PlanningResponse
{
    public Guid PlanId { get; set; }
    public List<ScheduledTask> Tasks { get; set; } = new();
    public DateTime GeneratedAt { get; set; }
    public string Status { get; set; } = "Success";
    public string? Message { get; set; }
}