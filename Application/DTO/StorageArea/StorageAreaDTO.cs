using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace Application.DTO
{
    public class StorageAreaDTO
    {
        public int Id { get; set; }
        [Required]
        [MaxLength(50)]
        public string Name { get; set; }
        public string Type { get; set; }
        public string Location { get; set; }
        public int MaxCapacity { get; set; }
        public int CurrentOccupancy { get; set; }
        public List<int> ServedDocks { get; set; }
        public Dictionary<string, double> DistancesToDocks { get; set; }
        public string ComplementaryInfo { get; set; }
    }
}

