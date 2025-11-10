namespace Planning.WebApi.Models;

public class PlanningRequest
{
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public List<string> ResourceIds { get; set; } = new();
    public List<string> StaffIds { get; set; } = new();
    public Dictionary<string, object>? Constraints { get; set; }
}
