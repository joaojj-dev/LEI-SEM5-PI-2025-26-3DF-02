namespace DataModel.Model;

using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("PhysicalResources")]
public class PhysicalResourceDataModel
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public long Id { get; set; }

    [Required]
    [MaxLength(50)]
    public string Code { get; set; }

    [Required]
    [MaxLength(500)]
    public string Description { get; set; }

    [Required]
    [MaxLength(50)]
    public string Kind { get; set; }

    [Required]
    public double OperationalCapacityValue { get; set; }

    [Required]
    [MaxLength(50)]
    public string OperationalCapacityUnit { get; set; }

    [MaxLength(100)]
    public string? AssignedArea { get; set; }

    [Required]
    [MaxLength(50)]
    public string Status { get; set; }

    public int? SetupTimeMinutes { get; set; }

    public string? QualificationRequirementsJson { get; set; } // Stored as JSON array of IDs
}

