using Domain.Model;

namespace DataModel.Model;

/// <summary>
/// EF data model for GDPR data rights requests.
/// </summary>
public class DataRightsRequestDataModel
{
    public long Id { get; set; }
    public DataRightsRequestType RequestType { get; set; }
    public string? UserExternalId { get; set; }
    public string? ContactEmail { get; set; }
    public string? ContactName { get; set; }
    public string? RequestedFields { get; set; }
    public string? AdditionalDetails { get; set; }
    public string Status { get; set; } = "Received";
    public string Channel { get; set; } = "spa";
    public DateTime CreatedAt { get; set; }
    public DateTime? AcknowledgedAt { get; set; }

    public DataRightsRequestDataModel() { }

    public DataRightsRequestDataModel(DataRightsRequest request)
    {
        Id = request.Id;
        RequestType = request.RequestType;
        UserExternalId = request.UserExternalId;
        ContactEmail = request.ContactEmail;
        ContactName = request.ContactName;
        RequestedFields = request.RequestedFields;
        AdditionalDetails = request.AdditionalDetails;
        Status = request.Status;
        Channel = request.Channel;
        CreatedAt = request.CreatedAt;
        AcknowledgedAt = request.AcknowledgedAt;
    }

    public DataRightsRequest ToDomain()
    {
        var req = new DataRightsRequest(RequestType, UserExternalId, ContactEmail, ContactName, RequestedFields, AdditionalDetails, Channel);
        typeof(DataRightsRequest).GetProperty(nameof(DataRightsRequest.Id))?.SetValue(req, Id);
        typeof(DataRightsRequest).GetProperty(nameof(DataRightsRequest.CreatedAt))?.SetValue(req, CreatedAt);
        if (AcknowledgedAt.HasValue)
        {
            typeof(DataRightsRequest).GetProperty(nameof(DataRightsRequest.AcknowledgedAt))?.SetValue(req, AcknowledgedAt);
            req.UpdateStatus(Status);
        }
        else if (!string.IsNullOrWhiteSpace(Status))
        {
            req.UpdateStatus(Status);
        }
        return req;
    }
}
