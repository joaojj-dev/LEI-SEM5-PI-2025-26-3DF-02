namespace Planning.WebApi.Models;

public class ResourceDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string? Location { get; set; }
    public int Capacity { get; set; }
    public bool IsAvailable { get; set; } = true;
    public string? Description { get; set; }
}

