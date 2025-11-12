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
            var existing = _repo.GetById(id) ?? throw new ArgumentException($"StorageArea with ID {id} not found.");

            // Opcional: só valida se vier um Id diferente e não for 0
            if (dto.Id != 0 && dto.Id != id)
                throw new ArgumentException("ID of the storage area cannot be changed.");

            // Ignorar dto.Id e atualizar apenas campos editáveis
            existing.Name = dto.Name;
            existing.Type = dto.Type;
            existing.Location = dto.Location;
            existing.MaxCapacity = dto.MaxCapacity;
            existing.CurrentOccupancy = dto.CurrentOccupancy;
            existing.ServedDocks = dto.ServedDocks;
            existing.DistancesToDocks = dto.DistancesToDocks;
            existing.ComplementaryInfo = dto.ComplementaryInfo;

            _repo.Update(existing);

            return new StorageAreaDTO
            {
                Id = existing.Id,
                Name = existing.Name,
                Type = existing.Type,
                Location = existing.Location,
                MaxCapacity = existing.MaxCapacity,
                CurrentOccupancy = existing.CurrentOccupancy,
                ServedDocks = existing.ServedDocks,
                DistancesToDocks = existing.DistancesToDocks,
                ComplementaryInfo = existing.ComplementaryInfo
            };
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
