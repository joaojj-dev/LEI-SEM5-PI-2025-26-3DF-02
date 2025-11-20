namespace Planning.WebApi.Models;

public class VesselDto
{
    public int Id { get; set; }
    public string Name { get; set; } = default!;
    public string Imo { get; set; } = default!;
    public string CallSign { get; set; } = default!;
    public string Flag { get; set; } = default!;
    public double Length { get; set; }
    public double Beam { get; set; }
    public double Draft { get; set; }
    public int Capacity { get; set; }
    public string VesselTypeName { get; set; } = default!;
    public DateTime CreatedTime { get; set; }
    public DateTime UpdatedTime { get; set; }
}