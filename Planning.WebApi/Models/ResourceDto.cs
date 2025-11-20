namespace Planning.WebApi.Models;

public class ResourceDto
{
    public int Id { get; set; }
    public string Code { get; set; } = default!;
    public string Description { get; set; } = default!;
    public string Kind { get; set; } = default!;
    public double OperationalCapacityValue { get; set; }
    public string OperationalCapacityUnit { get; set; } = default!;
    public string? AssignedArea { get; set; }
    public string Status { get; set; } = default!;
    public int? SetupTimeMinutes { get; set; }
    public List<int> QualificationRequirements { get; set; } = new();
}
