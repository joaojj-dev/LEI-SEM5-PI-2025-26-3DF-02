using System.Threading.Tasks;
using Domain.Model.Incident;

namespace Domain.IRepository
{
    public interface IIncidentTypeRepository : IGenericRepository<IncidentType>
    {
        Task<IncidentType?> GetByNameAsync(string name);
        Task UpdateAsync(IncidentType incidentType);
        Task SaveAsync();
    }
}
