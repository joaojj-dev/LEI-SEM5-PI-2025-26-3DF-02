using Application.DTO.VesselType;

namespace Application.DTO.Dock;

// DTO (Data Transfer Object) representing a Dock for data transfer between layers
// Contains all dock information in serializable format for REST APIs
public class DockDto
{
    // Unique identifier of the dock in the system
    public int Id { get; set; }
    
    // Name or number of the dock for identification in the port
    public required string Name { get; set; }
    
    // Specific location of the dock within the port
    public required string Location { get; set; }
    
    // Length of the dock in meters
    public double Length { get; set; }
    
    // Depth of the dock in meters
    public double Depth { get; set; }
    
    // Maximum draft allowed at the dock in meters
    public double MaxDraft { get; set; }
    
    // List of vessel types allowed to berth at this dock
    public required List<VesselTypeDto> AllowedVesselTypes { get; set; }
    
    // Date and time when the dock record was created
    public DateTime CreatedTime { get; set; }
    
    // Date and time when the dock record was last updated
    public DateTime UpdatedTime { get; set; }
}
