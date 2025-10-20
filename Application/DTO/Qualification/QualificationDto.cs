namespace Application.DTO.Qualification;

// DTO (Data Transfer Object) representing a Qualification for data transfer between layers
// Contains all qualification information in serializable format for REST APIs
public class QualificationDto
{
    // Unique identifier of the qualification in the system
    public int Id { get; set; }
    
    // Unique code of the qualification (e.g., "STS-CRANE-OP")
    public required string Code { get; set; }
    
    // Descriptive name of the qualification (e.g., "STS Crane Operator")
    public required string Name { get; set; }
    
    // Optional description providing details about the qualification
    public string? Description { get; set; }
    
    // Date and time when the qualification record was created
    public DateTime CreatedTime { get; set; }
    
    // Date and time when the qualification record was last updated
    public DateTime UpdatedTime { get; set; }
}