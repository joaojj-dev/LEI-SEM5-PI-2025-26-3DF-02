using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DataModel.Model;

// Data model for Qualification in the database
// Represents the structure of the Qualifications table with auto-increment ID
public class QualificationDataModel
{
    // Primary key of the qualification with auto-increment
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public int Id { get; set; }
    
    // Unique code of the qualification
    [Required]
    [MaxLength(50)]
    public required string Code { get; set; }
    
    // Descriptive name of the qualification
    [Required]
    [MaxLength(200)]
    public required string Name { get; set; }
    
    // Optional description of the qualification
    [MaxLength(500)]
    public string? Description { get; set; }
    
    // Date and time when the qualification was created
    [Required]
    public DateTime CreatedTime { get; set; }
    
    // Date and time when the qualification was last updated
    [Required]
    public DateTime UpdatedTime { get; set; }
}