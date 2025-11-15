namespace Planning.WebApi.Models;

public class DockDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public double Length { get; set; }
    public double Depth { get; set; }
    public double MaxDraft { get; set; }
    public DateTime CreatedTime { get; set; }
    public DateTime UpdatedTime { get; set; }
}