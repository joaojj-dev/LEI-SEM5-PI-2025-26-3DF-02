namespace Application.DTO.Dock;

// DTO for creating a new dock in the system
// Contains the minimum necessary data provided by the Port Authority Officer
public class CreateDockDto
{
    // Name or number of the dock (required)
    // Must be unique and identifiable within the port context
    public required string Name { get; set; }
    
    // Specific location of the dock within the port (required)
    // E.g.: "North Quay", "Terminal A", "Berth 5"
    public required string Location { get; set; }
    
    // Length of the dock in meters (required, > 0)
    // Determines the maximum size of vessels that can berth
    public double Length { get; set; }
    
    // Depth of the dock in meters (required, > 0)
    // Important for determining vessel accessibility
    public double Depth { get; set; }
    
    // Maximum draft allowed in meters (required, > 0)
    // Critical physical limitation for port operation safety
    public double MaxDraft { get; set; }
    
    // List of allowed vessel type names (required, min 1)
    // Determines which types of ships can use this dock
    public required List<string> AllowedVesselTypeNames { get; set; }
}
