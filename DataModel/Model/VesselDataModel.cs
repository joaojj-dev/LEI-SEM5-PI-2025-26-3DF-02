/*using System.ComponentModel.DataAnnotations;
using DataModel.Model;

public class VesselDataModel
{
    [Key]
    public int Id { get; set; } // EF Core irá auto-incrementar

    [Required]
    public string ImoNumber { get; set; } = string.Empty;

    [Required]
    public string Name { get; set; } = string.Empty;

    [Required]
    public int VesselTypeId { get; set; }

    public VesselTypeDataModel? VesselType { get; set; }


    [Required]
    public string Operator { get; set; } = string.Empty;
}*/