using Domain.Model.StorageArea;

namespace Domain.IRepository;

public interface IStorageAreaRepository
{
    StorageArea GetById(SAid id);
    IEnumerable<StorageArea> GetAll();
    void Add(StorageArea area);
    void Update(StorageArea area);
    void Delete(StorageArea area);
}