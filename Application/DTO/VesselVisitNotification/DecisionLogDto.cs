// csharp
namespace Application.DTOs.VesselVisitNotification;

public class DecisionLogDto
{
    public long OfficerId { get; set; }
    public DateTime Timestamp { get; set; }
    public string Outcome { get; set; } = string.Empty;
    public string? Reason { get; set; }
}
