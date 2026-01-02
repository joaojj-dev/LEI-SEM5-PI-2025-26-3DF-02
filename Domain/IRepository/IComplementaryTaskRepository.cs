using Domain.Model.ComplementaryTask;
using Domain.Model.VesselVisitNotification;

namespace Domain.IRepository;

public interface IComplementaryTaskRepository : IGenericRepository<ComplementaryTask>
{
    Task<ComplementaryTask?> GetByIdAsync(ComplementaryTaskId id);
    Task<IEnumerable<ComplementaryTask>> GetAllAsync();
    Task<IEnumerable<ComplementaryTask>> GetByVesselVisitIdAsync(VesselVisitNotificationId vesselVisitId);
    void Update(ComplementaryTask entity);
}
