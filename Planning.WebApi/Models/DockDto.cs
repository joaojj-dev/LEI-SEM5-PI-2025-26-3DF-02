namespace Planning.WebApi.Models;

public class DockDto
{
    public int Id { get; set; }
    public string Name { get; set; } = default!;
    public string Location { get; set; } = default!;
    public double Length { get; set; }
    public double Depth { get; set; }
    public double MaxDraft { get; set; }
    public List<string> AllowedVesselTypeNames { get; set; } = new();
    public DateTime CreatedTime { get; set; }
    public DateTime UpdatedTime { get; set; }
}