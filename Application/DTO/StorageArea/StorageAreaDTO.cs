using System.ComponentModel.DataAnnotations;

namespace Application.DTO
{
    public class StorageAreaDTO
    {
        public int Id { get; set; }

        [Required, MaxLength(50)]
        public string Name { get; set; } = default!;

        [Required]
        public string Type { get; set; } = default!;

        [Required]
        public string Location { get; set; } = default!;

        public int MaxCapacity { get; set; }
        public int CurrentOccupancy { get; set; }

        [Required]
        public List<int> ServedDocks { get; set; } = new();

        [Required]
        public Dictionary<string, double> DistancesToDocks { get; set; } = new();

        [Required]
        public string ComplementaryInfo { get; set; } = string.Empty;
    }
}