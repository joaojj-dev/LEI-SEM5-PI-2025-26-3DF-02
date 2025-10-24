namespace Domain.Model.VesselVisitNotification;

public class DecisionLog
{
    public long OfficerId { get; private set; }
    public DateTime Timestamp { get; private set; }
    public NotificationStatus Outcome { get; private set; }
    public string? Reason { get; private set; }

    public DecisionLog(long officerId, NotificationStatus outcome, string? reason = null)
    {
        OfficerId = officerId;
        Outcome = outcome;
        Reason = string.IsNullOrWhiteSpace(reason) ? null : reason.Trim();
        Timestamp = DateTime.UtcNow;
    }
}
