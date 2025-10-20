namespace Application.DTO.Qualification;

// DTO for creating a new qualification in the system
// Contains the minimum necessary data provided by the Logistics Operator
public class CreateQualificationDto
{
    // Unique code of the qualification (required)
    // Must be unique and identifiable (e.g., "STS-CRANE-OP", "TRUCK-DRV")
    public required string Code { get; set; }
    
    // Descriptive name of the qualification (required)
    // E.g.: "STS Crane Operator", "Truck Driver"
    public required string Name { get; set; }
    
    // Optional description providing details about the qualification
    // Can be used to explain requirements, certifications, etc.
    public string? Description { get; set; }
}