using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DataModel.Model
{
    public class StorageAreaDataModel
    {
        [Key]
        public int Id { get; set; }
        [Required]
        [MaxLength(50)]
        public string Name { get; set; }
        [Required]
        public string? Type { get; set; }
        [Required]
        [MaxLength(50)]
        public string? Location { get; set; }
        [Required]
        [Range(1, int.MaxValue)]
        public int MaxCapacity { get; set; }
        [Required]
        [Range(0, int.MaxValue)]
        public int CurrentOccupancy { get; set; }
        // Lista de IDs dos docks servidos
        public string? ServedDocks { get; set; } // Serializado como CSV ou JSON
        // Distâncias entre docks e área de armazenamento
        public string? DistancesToDocks { get; set; } // Serializado como JSON
        public string? ComplementaryInfo { get; set; }
    }
}
