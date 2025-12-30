using Domain.Model;

namespace DataModel.Model;

/// <summary>
/// EF data model to track policy acknowledgements by user.
/// </summary>
public class PolicyAcknowledgementDataModel
{
    public long Id { get; set; }
    public long PolicyId { get; set; }
    public string UserExternalId { get; set; } = null!;
    public string? UserEmail { get; set; }
    public DateTime AcknowledgedAt { get; set; }

    public PrivacyPolicyDataModel Policy { get; set; } = null!;

    public PolicyAcknowledgementDataModel() { }

    public PolicyAcknowledgementDataModel(PolicyAcknowledgement ack)
    {
        Id = ack.Id;
        PolicyId = ack.PolicyId;
        UserExternalId = ack.UserExternalId;
        UserEmail = ack.UserEmail;
        AcknowledgedAt = ack.AcknowledgedAt;
    }

    public PolicyAcknowledgement ToDomain()
    {
        var ack = new PolicyAcknowledgement(PolicyId, UserExternalId, UserEmail);
        typeof(PolicyAcknowledgement).GetProperty(nameof(PolicyAcknowledgement.Id))?.SetValue(ack, Id);
        typeof(PolicyAcknowledgement).GetProperty(nameof(PolicyAcknowledgement.AcknowledgedAt))?.SetValue(ack, AcknowledgedAt);
        return ack;
    }
}
