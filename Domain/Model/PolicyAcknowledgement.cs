namespace Domain.Model;

/// <summary>
/// Tracks which user acknowledged a given privacy policy version.
/// </summary>
public class PolicyAcknowledgement
{
    public long Id { get; set; }
    public long PolicyId { get; private set; }
    public string UserExternalId { get; private set; } = null!;
    public string? UserEmail { get; private set; }
    public DateTime AcknowledgedAt { get; private set; }

    private PolicyAcknowledgement() { }

    public PolicyAcknowledgement(long policyId, string userExternalId, string? userEmail)
    {
        if (policyId <= 0) throw new ArgumentException("Invalid policy id", nameof(policyId));
        if (string.IsNullOrWhiteSpace(userExternalId))
            throw new ArgumentException("User external id is required", nameof(userExternalId));

        PolicyId = policyId;
        UserExternalId = userExternalId;
        UserEmail = userEmail;
        AcknowledgedAt = DateTime.UtcNow;
    }
}
