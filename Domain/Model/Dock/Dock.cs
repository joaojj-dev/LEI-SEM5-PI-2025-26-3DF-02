namespace Domain.Model.Dock;

// Dock aggregate representing a dock in the domain
public class Dock
{
    // Unique identifier of the dock (value object)
    public required DockId Id { get; set; }
    
    // Name/Number of the dock (value object)
    public required DockName Name { get; set; }
    
    // Location of the dock within the port (value object)
    public required DockLocation Location { get; set; }
    
    // Physical length of the dock in meters (value object)
    public required DockLength Length { get; set; }
    
    // Water depth at the dock in meters (value object)
    public required DockDepth Depth { get; set; }
    
    // Maximum draft allowed at the dock in meters (value object)
    public required DockMaxDraft MaxDraft { get; set; }
    
    // Vessel types allowed to berth at this dock (value object)
    public required AllowedVesselTypes AllowedVesselTypes { get; set; }
    
    // Creation date/time of the dock (value object)
    public required DockCreatedTime CreatedTime { get; set; }
    
    // Last update date/time of the dock (value object)
    public required DockUpdatedTime UpdatedTime { get; set; }
}