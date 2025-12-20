using System;
using System.Collections.Generic;

namespace Application.DTO.Incident
{
    public class CreateIncidentDto
    {
        public Guid IncidentTypeId { get; set; }
        public DateTime StartTime { get; set; }
        public string Severity { get; set; }
        public string Description { get; set; }
        public string ResponsibleUserId { get; set; }
        public List<string> AffectedVveIds { get; set; }
    }
}

