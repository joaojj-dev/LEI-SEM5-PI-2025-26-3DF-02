using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace Domain.Model
{
    public class StorageArea
    {
        public int Id { get; set; }
        [Required]
        [MaxLength(50)]
        public string Name { get; set; }
        public string Type { get; set; } // e.g., yard, warehouse
        public string Location { get; set; }
        public int MaxCapacity { get; set; } // in TEUs
        public int CurrentOccupancy { get; set; }
        public List<int> ServedDocks { get; set; } = new List<int>(); // dock IDs
        public Dictionary<string, double> DistancesToDocks { get; set; } = new Dictionary<string, double>(); // dock name/id -> distance
        public string ComplementaryInfo { get; set; } // other info
    }
}

