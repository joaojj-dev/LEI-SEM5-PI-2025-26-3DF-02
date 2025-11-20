namespace Planning.WebApi.Models;

public class StorageAreaDto
{
    public int Id { get; set; }
    public string Name { get; set; } = default!;
    public string Type { get; set; } = default!; // "Yard", "Warehouse"
    public string Location { get; set; } = default!;
    public int MaxCapacity { get; set; }
    public int CurrentOccupancy { get; set; }
    public List<int> ServedDocks { get; set; } = new();
    public Dictionary<string, double> DistancesToDocks { get; set; } = new();
    public string? ComplementaryInfo { get; set; }
}