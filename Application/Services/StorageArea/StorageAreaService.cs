using Application.DTO;
using Domain.IRepository;
using Application.Mappers;
using Domain.Model.StorageArea;

namespace Application.Services.StorageArea
{
    public class StorageAreaService : IStorageAreaService
    {
        private readonly IStorageAreaRepository _repository;
        public StorageAreaService(IStorageAreaRepository repository)
        {
            _repository = repository;
        }

        public StorageAreaDTO Register(StorageAreaDTO dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Name) || dto.Name.Length > 50)
                throw new ArgumentException("Name is required and cannot exceed 50 characters.");

            if (dto.Type != "Yard" && dto.Type != "Warehouse")
                throw new ArgumentException("Type must be 'Yard' or 'Warehouse'.");

            if (string.IsNullOrWhiteSpace(dto.Location) || dto.Location.Length > 50)
                throw new ArgumentException("Location is required and cannot exceed 50 characters.");

            if (dto.MaxCapacity <= 0)
                throw new ArgumentException("MaxCapacity must be greater than 0.");

            if (dto.CurrentOccupancy < 0)
                throw new ArgumentException("CurrentOccupancy cannot be negative.");

            if (dto.CurrentOccupancy > dto.MaxCapacity)
                throw new ArgumentException("CurrentOccupancy cannot exceed MaxCapacity.");

            if (dto.ServedDocks == null || dto.ServedDocks.Count == 0)
                throw new ArgumentException("At least one served dock must be specified.");

            if (dto.DistancesToDocks == null || dto.DistancesToDocks.Count == 0)
                throw new ArgumentException("Distances to docks must be specified.");

            if (dto.ServedDocks.Count != dto.DistancesToDocks.Count)
                throw new ArgumentException("Number of served docks must match number of distance entries.");

            foreach (var dockId in dto.ServedDocks)
            {
                string key = $"Dock {dockId}";
                if (!dto.DistancesToDocks.ContainsKey(key))
                    throw new ArgumentException($"Distance for dock '{key}' must be provided.");
            }

            var domain = StorageAreaMapper.ToDomain(dto);

            _repository.Add(domain);
            dto.Id = domain.Id.Value;

            return dto;
        }

        public StorageAreaDTO Update(int id, StorageAreaDTO dto)
        {   var saId = new SAid(id);
            var existing = _repository.GetById(saId);
            if (existing == null)
                throw new ArgumentException("Storage area not found.");

            if (dto.Id != id)
                throw new ArgumentException("ID of the storage area cannot be changed.");
            
            if (string.IsNullOrWhiteSpace(dto.Name) || dto.Name.Length > 50)
                throw new ArgumentException("Name is required and cannot exceed 50 characters.");

            if (dto.Type != "Yard" && dto.Type != "Warehouse")
                throw new ArgumentException("Type must be 'Yard' or 'Warehouse'.");

            if (string.IsNullOrWhiteSpace(dto.Location) || dto.Location.Length > 50)
                throw new ArgumentException("Location is required and cannot exceed 50 characters.");

            if (dto.MaxCapacity <= 0)
                throw new ArgumentException("MaxCapacity must be greater than 0.");

            if (dto.CurrentOccupancy < 0)
                throw new ArgumentException("CurrentOccupancy cannot be negative.");

            if (dto.CurrentOccupancy > dto.MaxCapacity)
                throw new ArgumentException("CurrentOccupancy cannot exceed MaxCapacity.");

            if (dto.ServedDocks == null || dto.ServedDocks.Count == 0)
                throw new ArgumentException("At least one served dock must be specified.");

            if (dto.DistancesToDocks == null || dto.DistancesToDocks.Count == 0)
                throw new ArgumentException("Distances to docks must be specified.");

            if (dto.ServedDocks.Count != dto.DistancesToDocks.Count)
                throw new ArgumentException("Number of served docks must match number of distance entries.");

            foreach (var dockId in dto.ServedDocks)
            {
                string key = $"Dock {dockId}";
                if (!dto.DistancesToDocks.ContainsKey(key))
                    throw new ArgumentException($"Distance for dock '{key}' must be provided.");
            }

            var updated = StorageAreaMapper.ToDomain(dto);
            updated.Id = saId;

            _repository.Update(updated);

            return dto;
        }

        public IEnumerable<StorageAreaDTO> GetAll()
        {
            return _repository.GetAll()
                .Select(StorageAreaMapper.ToDTO)
                .ToList();
        }

        public StorageAreaDTO? GetById(int id)
        {
            var saId = new SAid(id);
            var area = _repository.GetById(saId);
            if (area == null) return null;

            return StorageAreaMapper.ToDTO(area);
        }

        public bool Delete(int id)
        {
            var saId = new SAid(id);
            var existing = _repository.GetById(saId);
            if (existing == null)
                return false;

            _repository.Delete(existing);
            return true;
        }
    }
}
