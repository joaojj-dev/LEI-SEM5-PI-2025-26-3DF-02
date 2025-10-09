using Domain.Model.Dock;

namespace Domain.IRepository;

public interface IDockRepository
{
    Task<Dock?> GetById(DockId id);
    Task<IEnumerable<Dock>> GetAll();
    Task Add(Dock dock);
    Task Update(Dock dock);
    Task Delete(Dock dock);
}