using System.ComponentModel.DataAnnotations;

namespace DataModel.Model
{
    public class VesselTypeDataModel
    {
        [Key]
        public int Id { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public int Capacity { get; set; }
        public int MaxNumberOfRows { get; set; }
        public int MaxNumberOfBays { get; set; }
        public int MaxNumberOfTiers { get; set; }
        public double Size { get; set; }
        public double MinDockLength { get; set; }
        public int MaxSTSNumber { get; set; }
        public double VolumeOfContainers { get; set; }
        public int MaxTEUCapacity { get; set; }

        public VesselTypeDataModel()
        {
            Name = string.Empty;
            Description = string.Empty;
        }
    }
}