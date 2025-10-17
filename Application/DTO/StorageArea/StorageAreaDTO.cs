using System.ComponentModel.DataAnnotations;

namespace Application.DTO
{
    public class StorageAreaDTO
    {
        public int Id { get; set; }
        [Required]
        [MaxLength(50)]
        public required string Name { get; set; }
        public required string Type { get; set; }
        public required string Location { get; set; }
        public int MaxCapacity { get; set; }
        public int CurrentOccupancy { get; set; }
        public required List<int> ServedDocks { get; set; }
        public required Dictionary<string, double> DistancesToDocks { get; set; }
        public required string ComplementaryInfo { get; set; }
    }
}