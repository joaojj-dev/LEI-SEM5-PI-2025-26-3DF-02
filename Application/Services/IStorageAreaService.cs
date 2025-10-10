using Application.DTO;

namespace Application.Services
{
    public interface IStorageAreaService
    {
        StorageAreaDTO Register(StorageAreaDTO dto);
        StorageAreaDTO Update(int id, StorageAreaDTO dto);
    }
}