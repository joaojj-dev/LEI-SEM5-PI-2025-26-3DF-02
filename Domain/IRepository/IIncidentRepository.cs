using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Model.Incident;

namespace Domain.IRepository
{
    public interface IIncidentRepository : IGenericRepository<Incident>
    {
        Task<IEnumerable<Incident>> GetActiveIncidentsAsync();
        Task<IEnumerable<Incident>> GetByVesselAsync(string vesselId);
        Task<IEnumerable<Incident>> GetByDateRangeAsync(DateTime start, DateTime end);
        Task<IEnumerable<Incident>> SearchAsync(string? vesselId, DateTime? start, DateTime? end, bool? active, IncidentSeverity? severity);
        Task UpdateAsync(Incident incident);
        Task SaveAsync();
    }
}
