namespace Planning.WebApi.Models;

public class ConfirmRebalanceRequest
{
    public string PlanId { get; set; } = string.Empty;
    public List<RebalanceAssignment> Assignments { get; set; } = new();
}

public class RebalanceAssignment
{
    public int VesselId { get; set; }
    public int NotificationId { get; set; }
    public int DockId { get; set; }
}
