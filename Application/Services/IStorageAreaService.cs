using Application.DTO;

namespace Application.Services
{
    public interface IStorageAreaService
    {
        StorageAreaDTO Register(StorageAreaDTO dto);
        StorageAreaDTO Update(int id, StorageAreaDTO dto);
        IEnumerable<StorageAreaDTO> GetAll();
        StorageAreaDTO GetById(int id);
        bool Delete(int id);
    }
}