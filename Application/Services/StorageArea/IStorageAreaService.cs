using Application.DTO;

namespace Application.Services.StorageArea
{
    public interface IStorageAreaService
    {
        StorageAreaDTO Register(StorageAreaDTO dto);
        StorageAreaDTO Update(int id, StorageAreaDTO dto);
        IEnumerable<StorageAreaDTO> GetAll();
        StorageAreaDTO? GetById(int id); // ✅ Agora retorna nullable
        bool Delete(int id);
    }
}