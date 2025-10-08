namespace Domain.Model.Dock;

public class Dock
{
    public required DockId Id { get; set; }
    public required DockName Name { get; set; }
    public required DockLocation Location { get; set; }
    public required DockLength Length { get; set; }
    public required DockDepth Depth { get; set; }
    public required DockMaxDraft MaxDraft { get; set; }
    public required AllowedVesselTypes AllowedVesselTypes { get; set; }
    public required DockCreatedTime CreatedTime { get; set; }
    public required DockUpdatedTime UpdatedTime { get; set; }
}