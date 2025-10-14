using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DataModel.Model;

// Data model for Dock in the database
// Represents the structure of the Docks table with auto-increment ID
public class DockDataModel
{
    // Primary key of the dock with auto-increment
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public int Id { get; set; }
    
    // Name or number of the dock
    [Required]
    [MaxLength(100)]
    public required string Name { get; set; }
    
    // Location of the dock within the port
    [Required]
    [MaxLength(200)]
    public required string Location { get; set; }
    
    // Length of the dock in meters
    [Required]
    public double Length { get; set; }
    
    // Depth of the dock in meters
    [Required]
    public double Depth { get; set; }
    
    // Maximum draft allowed in meters
    [Required]
    public double MaxDraft { get; set; }
    
    // IDs of allowed vessel types (stored as JSON or comma-separated string)
    [Required]
    public required string AllowedVesselTypeIds { get; set; }
    
    // Date and time when the dock was created
    [Required]
    public DateTime CreatedTime { get; set; }
    
    // Date and time when the dock was last updated
    [Required]
    public DateTime UpdatedTime { get; set; }
}
