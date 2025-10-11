using Application.DTO;
using Domain.IRepository;
using Domain.Model;

namespace Application.Services
{
    public class StorageAreaService: IStorageAreaService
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
            
            var domain = new StorageArea
            {
                Id = dto.Id,
                Name = dto.Name,
                Type = dto.Type,
                Location = dto.Location,
                MaxCapacity = dto.MaxCapacity,
                CurrentOccupancy = dto.CurrentOccupancy,
                ServedDocks = dto.ServedDocks,
                DistancesToDocks = dto.DistancesToDocks,
                ComplementaryInfo = dto.ComplementaryInfo
            };

            _repository.Add(domain);
            dto.Id = domain.Id;

            return dto;
        }

        public StorageAreaDTO Update(int id, StorageAreaDTO dto)
        {
            var existing = _repository.GetById(id);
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
            
            existing.Name = dto.Name;
            existing.Type = dto.Type;
            existing.Location = dto.Location;
            existing.MaxCapacity = dto.MaxCapacity;
            existing.CurrentOccupancy = dto.CurrentOccupancy;
            existing.ServedDocks = dto.ServedDocks;
            existing.DistancesToDocks = dto.DistancesToDocks;
            existing.ComplementaryInfo = dto.ComplementaryInfo;

            _repository.Update(existing);

            return dto;
        }
        
        public IEnumerable<StorageAreaDTO> GetAll()
        {
            return _repository.GetAll()
                .Select(area => new StorageAreaDTO
                {
                    Id = area.Id,
                    Name = area.Name,
                    Type = area.Type,
                    Location = area.Location,
                    MaxCapacity = area.MaxCapacity,
                    CurrentOccupancy = area.CurrentOccupancy,
                    ServedDocks = area.ServedDocks,
                    DistancesToDocks = area.DistancesToDocks,
                    ComplementaryInfo = area.ComplementaryInfo
                }).ToList();
        }

        public StorageAreaDTO GetById(int id)
        {
            var area = _repository.GetById(id);
            if (area == null) return null;

            return new StorageAreaDTO
            {
                Id = area.Id,
                Name = area.Name,
                Type = area.Type,
                Location = area.Location,
                MaxCapacity = area.MaxCapacity,
                CurrentOccupancy = area.CurrentOccupancy,
                ServedDocks = area.ServedDocks,
                DistancesToDocks = area.DistancesToDocks,
                ComplementaryInfo = area.ComplementaryInfo
            };
        }
        
        public bool Delete(int id)
        {
            var existing = _repository.GetById(id);
            if (existing == null)
                return false;

            _repository.Delete(existing);
            return true;
        }

    }
}