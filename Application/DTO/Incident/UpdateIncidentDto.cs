using System;
using System.Collections.Generic;

namespace Application.DTO.Incident
{
    public class UpdateIncidentDto
    {
        public string Severity { get; set; }
        public string Description { get; set; }
        public DateTime? EndTime { get; set; }
        public List<string> AffectedVveIds { get; set; }
    }
}

