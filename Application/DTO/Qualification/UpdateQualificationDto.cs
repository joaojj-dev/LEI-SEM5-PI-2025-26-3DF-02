namespace Application.DTO.Qualification;

// DTO for updating an existing qualification in the system
// Contains the fields that can be modified after creation
public class UpdateQualificationDto
{
    // Descriptive name of the qualification (required)
    // Can be changed to reflect organizational changes
    public required string Name { get; set; }
    
    // Optional description providing details about the qualification
    // Can be updated to add more information or clarify requirements
    public string? Description { get; set; }
}