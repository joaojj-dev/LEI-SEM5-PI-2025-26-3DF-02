namespace Application.DTOs.VesselVisitNotification;

public class VesselVisitNotificationResponseDTO
{
        public int Id { get; set; }
        public int VesselId { get; set; }
        public string VesselName { get; set; } = string.Empty;
        public long RepresentativeId { get; set; }
        public int PreferredDockId { get; set; }
        public DateTime EstimatedArrival { get; set; }
        public DateTime EstimatedDeparture { get; set; }
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public CargoManifestDto? CargoManifest { get; set; }
        public List<CrewMemberDto>? CrewList { get; set; }
        public List<DecisionLogDto>? DecisionLogs { get; set; }
}