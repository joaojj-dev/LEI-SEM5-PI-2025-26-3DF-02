using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DataModel.Model
{
    public class ComplementaryTaskDataModel
    {
        [Key]
        public Guid Id { get; set; }

        [Required]
        public int CategoryId { get; set; }

        [ForeignKey("CategoryId")]
        public ComplementaryTaskCategoryDataModel Category { get; set; }

        [Required]
        public int VesselVisitId { get; set; }

        [ForeignKey("VesselVisitId")]
        public VesselVisitNotificationDataModel VesselVisit { get; set; }
        
        [Required]
        public string ResponsibleTeam { get; set; }

        [Required]
        public DateTime StartTime { get; set; }

        public DateTime? EndTime { get; set; }

        [Required]
        public string Status { get; set; }

        [Required]
        public bool IsSuspending { get; set; }
    }
}

