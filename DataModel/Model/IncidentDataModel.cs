using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DataModel.Model
{
    public class IncidentDataModel
    {
        [Key]
        public Guid Id { get; set; }
        
        public Guid IncidentTypeId { get; set; }
        
        [ForeignKey("IncidentTypeId")]
        public IncidentTypeDataModel IncidentType { get; set; }
        
        public DateTime StartTime { get; set; }
        public DateTime? EndTime { get; set; }
        public string Severity { get; set; }
        public string Description { get; set; }
        public string ResponsibleUserId { get; set; }
        
        public List<IncidentAffectedVveDataModel> AffectedVves { get; set; }
    }
}

