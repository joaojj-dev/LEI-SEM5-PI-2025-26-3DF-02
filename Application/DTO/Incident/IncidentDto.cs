using System;
using System.Collections.Generic;

namespace Application.DTO.Incident
{
    public class IncidentDto
    {
        public Guid Id { get; set; }
        public IncidentTypeDto IncidentType { get; set; }
        public DateTime StartTime { get; set; }
        public DateTime? EndTime { get; set; }
        public string Severity { get; set; }
        public string Description { get; set; }
        public string ResponsibleUserId { get; set; }
        public List<string> AffectedVveIds { get; set; }
        public TimeSpan? Duration { get; set; }
    }
}

