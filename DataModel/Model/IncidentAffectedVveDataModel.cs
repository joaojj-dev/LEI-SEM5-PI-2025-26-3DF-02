using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DataModel.Model
{
    public class IncidentAffectedVveDataModel
    {
        [Key]
        public int Id { get; set; }
        
        public Guid IncidentId { get; set; }
        
        [ForeignKey("IncidentId")]
        public IncidentDataModel Incident { get; set; }
        
        public int VveId { get; set; }
    }
}

