using System.ComponentModel.DataAnnotations;

namespace DataModel.Model
{
    public class ComplementaryTaskCategoryDataModel
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string Code { get; set; }

        [Required]
        public string Name { get; set; }

        [Required]
        public string Description { get; set; }

        public int? DefaultDuration { get; set; }

        public ComplementaryTaskCategoryDataModel()
        {
            Code = string.Empty;
            Name = string.Empty;
            Description = string.Empty;
        }
    }
}

