using System.ComponentModel.DataAnnotations;

namespace DataModel.Model
{
    public class VesselTypeDataModel
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string Name { get; set; }

        [Required]
        public string Description { get; set; }

        [Required]
        public int Capacity { get; set; }

        [Required]
        public int MaxNumberOfRows { get; set; }

        [Required]
        public int MaxNumberOfBays { get; set; }

        [Required]
        public int MaxNumberOfTiers { get; set; }

        [Required]
        public double Size { get; set; }

        [Required]
        public double MinDockLength { get; set; }

        [Required]
        public int MaxSTSNumber { get; set; }

        [Required]
        public double VolumeOfContainers { get; set; }

        [Required]
        public int MaxTEUCapacity { get; set; }

        public VesselTypeDataModel()
        {
            Name = string.Empty;
            Description = string.Empty;
        }
    }
}