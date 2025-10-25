namespace Application.DTO.Dock;

// DTO for updating an existing dock in the system
// Contains the same fields as CreateDockDto but applied to an already registered dock
public class UpdateDockDto
{
    // Name or number of the dock (required)
    // Can be changed to reflect organizational changes in the port
    public required string Name { get; set; }
    
    // Specific location of the dock within the port (required)
    // Can be updated if there is physical reorganization of the port
    public required string Location { get; set; }
    
    // Length of the dock in meters (required, > 0)
    // Can be changed due to expansion or modification works
    public double Length { get; set; }
    
    // Depth of the dock in meters (required, > 0)
    // Can be updated after dredging or deepening works
    public double Depth { get; set; }
    
    // Maximum draft allowed in meters (required, > 0)
    // Can be changed based on new safety assessments
    public double MaxDraft { get; set; }
    
    // List of allowed vessel type names (required, min 1)
    // Can be modified to reflect changes in port policy
    public required List<string> AllowedVesselTypeNames { get; set; }
}
