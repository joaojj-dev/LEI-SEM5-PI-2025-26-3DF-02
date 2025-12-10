namespace OEM.Backend.Models;

public class IncidentRequest
{
    public Guid IncidentTypeId { get; set; }
    public Guid VesselVisitExecutionId { get; set; }
    public string Summary { get; set; } = string.Empty;
    public string? Impact { get; set; }
    public DateTimeOffset? OccurredAt { get; set; }
    public string? Resolution { get; set; }
}

public class IncidentUpdateRequest
{
    public Guid? IncidentTypeId { get; set; }
    public Guid? VesselVisitExecutionId { get; set; }
    public string? Summary { get; set; }
    public string? Impact { get; set; }
    public DateTimeOffset? OccurredAt { get; set; }
    public string? Resolution { get; set; }
}
