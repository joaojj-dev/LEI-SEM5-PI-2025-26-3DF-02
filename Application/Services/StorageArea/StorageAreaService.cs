using Application.DTO;
using Domain.IRepository;
using Application.Mappers;
using DataModel.Repository;
using Domain.Model.StorageArea;
using Domain.Model.Dock;

namespace Application.Services.StorageArea
{
    public class StorageAreaService : IStorageAreaService
    {
        private readonly IStorageAreaRepository _repository;
        private readonly IDockRepository _dockRepository;
        public StorageAreaService(IStorageAreaRepository repository, IDockRepository dockRepository)
        {
            _repository = repository;
            _dockRepository = dockRepository;
        }

        public StorageAreaDTO Register(StorageAreaDTO dto)
        {
            if (dto.Id > 0)
            {
                var providedId = new SAid(dto.Id);
                var existingWithId = _repository.GetById(providedId);
                if (existingWithId != null)
                    throw new ArgumentException($"There's already a storage area with the same ID {dto.Id}.");
            }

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

            foreach (var dockId in dto.ServedDocks)
            {
                var dock = _dockRepository.GetById(new DockId(dockId)).GetAwaiter().GetResult();
                if (dock == null) throw new ArgumentException($"Dock with ID {dockId} doesn't exist.");
            }

            var domain = StorageAreaMapper.ToDomain(dto);

            _repository.Add(domain);
            dto.Id = domain.Id.Value;

            return dto;
        }

        /*public StorageAreaDTO Update(int id, StorageAreaDTO dto)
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
            
            foreach (var dockId in dto.ServedDocks)
            {
                var dock = _dockRepository.GetById(new DockId(dockId)).GetAwaiter().GetResult();
                if (dock == null) throw new ArgumentException($"Dock with ID {dockId} doesn't exist.");
            }

            var updated = StorageAreaMapper.ToDomain(dto);
            updated.Id = saId;

            _repository.Update(updated);

            return dto;
        }*/

        public StorageAreaDTO Update(int id, StorageAreaDTO dto)
        {
            var saId = new SAid(id);
            var existing = _repository.GetById(saId);
            if (existing == null)
                throw new ArgumentException($"StorageArea with ID {id} not found.");

            // Só valida se vier um Id diferente e não for 0
            if (dto.Id != 0 && dto.Id != id)
                throw new ArgumentException("ID of the storage area cannot be changed.");

            // Validações (iguais ao Register)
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

            // Verificar existência dos docks
            foreach (var dockId in dto.ServedDocks)
            {
                var dock = _dockRepository.GetById(new DockId(dockId)).GetAwaiter().GetResult();
                if (dock == null) throw new ArgumentException($"Dock with ID {dockId} doesn't exist.");
            }

            // Reconstituir domínio e manter o mesmo Id
            var updated = StorageAreaMapper.ToDomain(dto);
            updated.Id = saId;

            _repository.Update(updated);

            return StorageAreaMapper.ToDTO(updated);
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
