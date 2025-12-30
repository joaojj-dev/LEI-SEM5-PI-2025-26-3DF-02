using Domain.Model;

namespace Application.DTO.Privacy;

public class CreateDataRightsRequestDTO
{
    public DataRightsRequestType RequestType { get; set; }
    public string? RequestedFields { get; set; }
    public string? AdditionalDetails { get; set; }
    public string? ContactEmail { get; set; }
    public string? ContactName { get; set; }
    public string? Format { get; set; }
}

public class DataRightsRequestDTO
{
    public long Id { get; set; }
    public DataRightsRequestType RequestType { get; set; }
    public string? RequestedFields { get; set; }
    public string? AdditionalDetails { get; set; }
    public string Status { get; set; } = "Received";
    public DateTime CreatedAt { get; set; }
    public DateTime? AcknowledgedAt { get; set; }
}
