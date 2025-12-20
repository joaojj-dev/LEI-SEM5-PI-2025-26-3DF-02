using System;
using System.Collections.Generic;
using System.Linq;
using DataModel.Model;
using Domain.Model.Incident;

namespace DataModel.Mapper
{
    public static class IncidentMapper
    {
        public static IncidentDataModel ToDataModel(Incident incident)
        {
            return new IncidentDataModel
            {
                Id = incident.Id,
                IncidentTypeId = incident.IncidentType.Id,
                StartTime = incident.StartTime,
                EndTime = incident.EndTime,
                Severity = incident.Severity.ToString(),
                Description = incident.Description,
                ResponsibleUserId = incident.ResponsibleUserId,
                AffectedVves = incident.AffectedVveIds.Select(id => new IncidentAffectedVveDataModel
                {
                    IncidentId = incident.Id,
                    VveId = int.Parse(id)
                }).ToList()
            };
        }

        public static Incident ToDomain(IncidentDataModel dataModel)
        {
            // We need IncidentType domain object.
            // Assuming IncidentType is loaded in dataModel.
            var incidentType = new IncidentType(dataModel.IncidentType.Name, dataModel.IncidentType.Description);
            // Reflection to set Id
            typeof(IncidentType).GetProperty("Id")?.SetValue(incidentType, dataModel.IncidentType.Id);

            var severity = Enum.Parse<IncidentSeverity>(dataModel.Severity);
            
            var incident = new Incident(incidentType, dataModel.StartTime, severity, dataModel.Description, dataModel.ResponsibleUserId);
            
            // Set Id
            typeof(Incident).GetProperty("Id")?.SetValue(incident, dataModel.Id);
            
            // Set EndTime
            if (dataModel.EndTime.HasValue)
            {
                incident.Resolve(dataModel.EndTime.Value);
            }
            
            // Set Affected VVEs
            if (dataModel.AffectedVves != null)
            {
                foreach (var vve in dataModel.AffectedVves)
                {
                    incident.AddAffectedVve(vve.VveId.ToString());
                }
            }

            return incident;
        }
    }
}

