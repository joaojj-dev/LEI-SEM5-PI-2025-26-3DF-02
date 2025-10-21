namespace Application.DTO.PhysicalResource;

public class PhysicalResourceDto
{
    public long Id { get; set; }
    public string Code { get; set; }
    public string Description { get; set; }
    public string Kind { get; set; }
    public double OperationalCapacityValue { get; set; }
    public string OperationalCapacityUnit { get; set; }
    public string? AssignedArea { get; set; }
    public string Status { get; set; }
    public int? SetupTimeMinutes { get; set; }
    public List<int> QualificationRequirements { get; set; }
}