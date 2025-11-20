namespace Planning.WebApi.Models;

public class VesselVisitNotificationResponseDTO
{
    public int Id { get; set; }
    public int VesselId { get; set; }
    public string VesselName { get; set; } = default!;
    public long RepresentativeId { get; set; }
    public int PreferredDockId { get; set; }
    public DateTime EstimatedArrival { get; set; }
    public DateTime EstimatedDeparture { get; set; }
    public string Status { get; set; } = default!;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public CargoManifestDto? CargoManifest { get; set; }
    public List<CrewMemberDto> CrewList { get; set; } = new();
}

public class CargoManifestDto
{
    public List<ContainerDto> ContainersToUnload { get; set; } = new();
    public List<ContainerDto> ContainersToLoad { get; set; } = new();
}

public class ContainerDto
{
    public string ContainerId { get; set; } = default!;
    public string Type { get; set; } = default!;
    public double WeightKg { get; set; }
    public int Bay { get; set; }
    public int Row { get; set; }
    public int Tier { get; set; }
}

public class CrewMemberDto
{
    public string Name { get; set; } = default!;
    public string CitizenId { get; set; } = default!;
    public string Nationality { get; set; } = default!;
}