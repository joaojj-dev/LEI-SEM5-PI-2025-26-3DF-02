namespace Domain.Model.Dock;

// Dock aggregate representing a dock in the domain
public class Dock
{
    // Unique identifier of the dock (value object)
    public DockId Id { get; private set; }
    
    // Name/Number of the dock (value object)
    public DockName Name { get; private set; }
    
    // Location of the dock within the port (value object)
    public DockLocation Location { get; private set; }
    
    // Physical length of the dock in meters (value object)
    public DockLength Length { get; private set; }
    
    // Water depth at the dock in meters (value object)
    public DockDepth Depth { get; private set; }
    
    // Maximum draft allowed at the dock in meters (value object)
    public DockMaxDraft MaxDraft { get; private set; }
    
    // Vessel types allowed to berth at this dock (value object)
    public AllowedVesselTypes AllowedVesselTypes { get; private set; }
    
    // Creation date/time of the dock (value object)
    public DockCreatedTime CreatedTime { get; private set; }
    
    // Last update date/time of the dock (value object)
    public DockUpdatedTime UpdatedTime { get; private set; }

    // Constructor for creating a new dock
    public Dock(DockId id, DockName name, DockLocation location, DockLength length, 
                DockDepth depth, DockMaxDraft maxDraft, AllowedVesselTypes allowedVesselTypes)
    {
        Id = id;
        Name = name;
        Location = location;
        Length = length;
        Depth = depth;
        MaxDraft = maxDraft;
        AllowedVesselTypes = allowedVesselTypes;
        CreatedTime = new DockCreatedTime(DateTime.UtcNow);
        UpdatedTime = new DockUpdatedTime(DateTime.UtcNow);
    }

    // Empty constructor for EF Core (required for database mapping)
    private Dock() { }

    // Updates the name of the dock
    public void UpdateName(DockName name)
    {
        Name = name;
        UpdatedTime = new DockUpdatedTime(DateTime.UtcNow);
    }

    // Updates the location of the dock
    public void UpdateLocation(DockLocation location)
    {
        Location = location;
        UpdatedTime = new DockUpdatedTime(DateTime.UtcNow);
    }

    // Updates the physical length of the dock
    public void UpdateLength(DockLength length)
    {
        Length = length;
        UpdatedTime = new DockUpdatedTime(DateTime.UtcNow);
    }

    // Updates the water depth of the dock
    public void UpdateDepth(DockDepth depth)
    {
        Depth = depth;
        UpdatedTime = new DockUpdatedTime(DateTime.UtcNow);
    }

    // Updates the maximum draft allowed at the dock
    public void UpdateMaxDraft(DockMaxDraft maxDraft)
    {
        MaxDraft = maxDraft;
        UpdatedTime = new DockUpdatedTime(DateTime.UtcNow);
    }

    // Updates the vessel types allowed to berth at this dock
    public void UpdateAllowedVesselTypes(AllowedVesselTypes allowedVesselTypes)
    {
        AllowedVesselTypes = allowedVesselTypes;
        UpdatedTime = new DockUpdatedTime(DateTime.UtcNow);
    }

    // Updates all dock information at once
    public void Update(DockName name, DockLocation location, DockLength length,
                      DockDepth depth, DockMaxDraft maxDraft, AllowedVesselTypes allowedVesselTypes)
    {
        Name = name;
        Location = location;
        Length = length;
        Depth = depth;
        MaxDraft = maxDraft;
        AllowedVesselTypes = allowedVesselTypes;
        UpdatedTime = new DockUpdatedTime(DateTime.UtcNow);
    }
}