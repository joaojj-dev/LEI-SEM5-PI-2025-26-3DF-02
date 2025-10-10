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
            if (dto.CurrentOccupancy > dto.MaxCapacity)
                throw new System.ArgumentException("Current occupancy cannot exceed maximum capacity.");
            var domain = new StorageArea
            {
                Type = dto.Type,
                Location = dto.Location,
                MaxCapacity = dto.MaxCapacity,
                CurrentOccupancy = dto.CurrentOccupancy,
                ServedDocks = dto.ServedDocks ?? new List<int>(),
                DistancesToDocks = dto.DistancesToDocks ?? new Dictionary<string, double>(),
                ComplementaryInfo = dto.ComplementaryInfo
            };
            _repository.Add(domain);
            dto.Id = domain.Id;
            return dto;
        }

        public StorageAreaDTO Update(int id, StorageAreaDTO dto)
        {
            if (dto.CurrentOccupancy > dto.MaxCapacity)
                throw new System.ArgumentException("Current occupancy cannot exceed maximum capacity.");
            var existing = _repository.GetById(id);
            if (existing == null)
                throw new System.ArgumentException("Storage area not found.");
            existing.Type = dto.Type;
            existing.Location = dto.Location;
            existing.MaxCapacity = dto.MaxCapacity;
            existing.CurrentOccupancy = dto.CurrentOccupancy;
            existing.ServedDocks = dto.ServedDocks ?? new List<int>();
            existing.DistancesToDocks = dto.DistancesToDocks ?? new Dictionary<string, double>();
            existing.ComplementaryInfo = dto.ComplementaryInfo;
            _repository.Update(existing);
            return dto;
        }
    }
}