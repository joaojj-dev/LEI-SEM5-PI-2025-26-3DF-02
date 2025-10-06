namespace Domain.Model.Dock;

public class Dock
{
    public DockId Id { get; set; }
    public DockName Name { get; set; }
    public DockLocation Location { get; set; }
    public DockLength Length { get; set; }
    public DockDepth Depth { get; set; }
    public DockMaxDraft MaxDraft { get; set; }
    public AllowedVesselTypes AllowedVesselTypes { get; set; }
    public DockCreatedTime CreatedTime { get; set; }
    public DockUpdatedTime UpdatedTime { get; set; }
    
}