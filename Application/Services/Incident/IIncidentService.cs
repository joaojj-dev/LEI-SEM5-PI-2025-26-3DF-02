using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTO.Incident;

namespace Application.Services.Incident
{
    public interface IIncidentService
    {
        Task<IncidentDto> CreateIncidentAsync(CreateIncidentDto dto);
        Task<IncidentDto?> GetIncidentByIdAsync(Guid id);
        Task<IEnumerable<IncidentDto>> GetAllIncidentsAsync();
        Task<IEnumerable<IncidentDto>> GetActiveIncidentsAsync();
        Task<IEnumerable<IncidentDto>> GetIncidentsByVesselAsync(string vesselId);
        Task<IEnumerable<IncidentDto>> GetIncidentsByDateRangeAsync(DateTime start, DateTime end);
        Task<IEnumerable<IncidentDto>> SearchIncidentsAsync(string? vesselId, DateTime? start, DateTime? end, bool? active, string? severity);
        Task<IncidentDto?> UpdateIncidentAsync(Guid id, UpdateIncidentDto dto);
        Task<bool> DeleteIncidentAsync(Guid id);
        Task<IEnumerable<IncidentTypeDto>> GetAllIncidentTypesAsync();
        Task<IncidentTypeDto?> GetIncidentTypeByIdAsync(Guid id);
        Task<IncidentTypeDto> CreateIncidentTypeAsync(CreateIncidentTypeDto dto);
        Task<IncidentTypeDto?> UpdateIncidentTypeAsync(Guid id, CreateIncidentTypeDto dto);
    }
}
