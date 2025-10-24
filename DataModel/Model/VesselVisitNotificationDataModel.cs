using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DataModel.Model;

// Data model for storing VesselVisitNotification in the database
public class VesselVisitNotificationDataModel
{
    // Primary key - auto-increment
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public int Id { get; set; }
    
    // Foreign key to Vessel
    [Required]
    public int VesselId { get; set; }
    
    // Foreign key to Representative
    [Required]
    public long RepresentativeId { get; set; }
    
    public string? DecisionLogsJson { get; set; }
    // Foreign key to Dock (preferred dock)
    [Required]
    public int PreferredDockId { get; set; }
    
    // Estimated arrival time (UTC)
    [Required]
    public DateTime EstimatedArrival { get; set; }
    
    // Estimated departure time (UTC)
    [Required]
    public DateTime EstimatedDeparture { get; set; }
    
    // Cargo manifest stored as JSON
    [Required]
    public string CargoManifestJson { get; set; }
    
    // Crew list stored as JSON (nullable - optional)
    public string? CrewListJson { get; set; }
    
    // Notification status (0=Pending, 1=Approved, 2=Rejected)
    [Required]
    public int Status { get; set; }
    
    // Timestamp when notification was created
    [Required]
    public DateTime CreatedAt { get; set; }
    
    // Timestamp when notification was last updated
    [Required]
    public DateTime UpdatedAt { get; set; }
}