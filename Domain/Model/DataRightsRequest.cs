using System.Text.Json.Serialization;

namespace Domain.Model;

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum DataRightsRequestType
{
    Access = 0,
    Rectification = 1,
    Deletion = 2
}

/// <summary>
/// Records a GDPR data rights request (access/rectification/deletion).
/// </summary>
public class DataRightsRequest
{
    public long Id { get; set; }
    public DataRightsRequestType RequestType { get; private set; }
    public string? UserExternalId { get; private set; }
    public string? ContactEmail { get; private set; }
    public string? ContactName { get; private set; }
    public string? RequestedFields { get; private set; }
    public string? AdditionalDetails { get; private set; }
    public string Status { get; private set; } = "Received";
    public string Channel { get; private set; } = "spa";
    public DateTime CreatedAt { get; private set; }
    public DateTime? AcknowledgedAt { get; private set; }

    private DataRightsRequest() { }

    public DataRightsRequest(
        DataRightsRequestType requestType,
        string? userExternalId,
        string? contactEmail,
        string? contactName,
        string? requestedFields,
        string? additionalDetails,
        string channel = "spa")
    {
        RequestType = requestType;
        UserExternalId = userExternalId;
        ContactEmail = contactEmail;
        ContactName = contactName;
        RequestedFields = requestedFields;
        AdditionalDetails = additionalDetails;
        Channel = channel;
        CreatedAt = DateTime.UtcNow;
    }

    public void Acknowledge()
    {
        AcknowledgedAt = DateTime.UtcNow;
        Status = "Acknowledged";
    }

    public void UpdateStatus(string status)
    {
        if (string.IsNullOrWhiteSpace(status))
            throw new ArgumentException("Status is required", nameof(status));
        Status = status;
    }
}
