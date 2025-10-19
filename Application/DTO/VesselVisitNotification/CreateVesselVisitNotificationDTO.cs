namespace Application.DTOs.VesselVisitNotification;

public class CreateVesselVisitNotificationDTO
{
    public int VesselId { get; set; }
    public long RepresentativeId { get; set; }
    public int PreferredDockId { get; set; }
    public DateTime EstimatedArrival { get; set; }
    public DateTime EstimatedDeparture { get; set; }
    public CargoManifestDto CargoManifest { get; set; } = new();
    public List<CrewMemberDto>? CrewList { get; set; }
}