using System;
using System.Linq;
using Application.DTO.Incident;
using Domain.Model.Incident;

namespace Application.Mappers
{
    public static class IncidentDtoMapper
    {
        public static IncidentDto ToDto(Incident incident)
        {
            return new IncidentDto
            {
                Id = incident.Id,
                IncidentType = new IncidentTypeDto
                {
                    Id = incident.IncidentType.Id,
                    Name = incident.IncidentType.Name,
                    Description = incident.IncidentType.Description
                },
                StartTime = incident.StartTime,
                EndTime = incident.EndTime,
                Severity = incident.Severity.ToString(),
                Description = incident.Description,
                ResponsibleUserId = incident.ResponsibleUserId,
                AffectedVveIds = incident.AffectedVveIds.ToList(),
                Duration = incident.GetDuration()
            };
        }
    }
}

