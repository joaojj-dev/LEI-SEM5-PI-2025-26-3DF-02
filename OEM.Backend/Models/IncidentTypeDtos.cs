namespace OEM.Backend.Models;

public class IncidentTypeRequest
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Severity { get; set; }
    public string? Description { get; set; }
    public Guid? ParentIncidentTypeId { get; set; }
}

public class IncidentTypeUpdateRequest
{
    public string? Code { get; set; }
    public string? Name { get; set; }
    public string? Severity { get; set; }
    public string? Description { get; set; }
    public Guid? ParentIncidentTypeId { get; set; }
}
