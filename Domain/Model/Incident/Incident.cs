using System;
using System.Collections.Generic;
using Domain.Model.VesselVisitNotification;

namespace Domain.Model.Incident
{
    public class Incident
    {
        public Guid Id { get; private set; }
        public IncidentType IncidentType { get; private set; }
        public DateTime StartTime { get; private set; }
        public DateTime? EndTime { get; private set; }
        public IncidentSeverity Severity { get; private set; }
        public string Description { get; private set; }
        public string ResponsibleUserId { get; private set; }
        
        // List of affected Vessel Visit Notification IDs
        private readonly List<string> _affectedVveIds;
        public IReadOnlyCollection<string> AffectedVveIds => _affectedVveIds.AsReadOnly();

        public Incident(IncidentType incidentType, DateTime startTime, IncidentSeverity severity, string description, string responsibleUserId)
        {
            Id = Guid.NewGuid();
            IncidentType = incidentType;
            StartTime = startTime;
            Severity = severity;
            Description = description;
            ResponsibleUserId = responsibleUserId;
            _affectedVveIds = new List<string>();
        }

        // Constructor for ORM
        protected Incident() 
        {
            _affectedVveIds = new List<string>();
        }

        public void Resolve(DateTime endTime)
        {
            if (endTime < StartTime)
                throw new ArgumentException("End time cannot be before start time.");
            
            EndTime = endTime;
        }

        public TimeSpan? GetDuration()
        {
            if (EndTime.HasValue)
            {
                return EndTime.Value - StartTime;
            }
            return null;
        }

        public void AddAffectedVve(string vveId)
        {
            if (!_affectedVveIds.Contains(vveId))
            {
                _affectedVveIds.Add(vveId);
            }
        }

        public void RemoveAffectedVve(string vveId)
        {
            if (_affectedVveIds.Contains(vveId))
            {
                _affectedVveIds.Remove(vveId);
            }
        }
        
        public void UpdateDetails(IncidentSeverity severity, string description)
        {
            Severity = severity;
            Description = description;
        }
    }
}

