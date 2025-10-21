namespace Application.DTO.PhysicalResource;

public class UpdatePhysicalResourceDto
{
    public string Description { get; set; }
    public double OperationalCapacityValue { get; set; }
    public string OperationalCapacityUnit { get; set; }
    public string? AssignedArea { get; set; }
    public int? SetupTimeMinutes { get; set; }
    public List<int>? QualificationRequirements { get; set; }
}

