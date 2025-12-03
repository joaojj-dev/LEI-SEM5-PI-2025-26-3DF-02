namespace Application.DTOs.VesselVisitNotification;

public class UpdateVesselVisitNotificationDTO
{
    public int? VesselId { get; set; }
    public DateTime? EstimatedArrival { get; set; }
    public DateTime? EstimatedDeparture { get; set; }
    public int? PreferredDockId { get; set; }
    public CargoManifestDto? CargoManifest { get; set; }
    public List<CrewMemberDto>? CrewList { get; set; }
}

public class CargoManifestDto
{
    public List<ContainerDto> ContainersToUnload { get; set; } = new();
    public List<ContainerDto> ContainersToLoad { get; set; } = new();
}

public class ContainerDto
{
    public string ContainerId { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public double WeightKg { get; set; }
    public int Bay { get; set; }
    public int Row { get; set; }
    public int Tier { get; set; }
}

public class CrewMemberDto
{
    public string Name { get; set; } = string.Empty;
    public string CitizenId { get; set; } = string.Empty;
    public string Nationality { get; set; } = string.Empty;
}
