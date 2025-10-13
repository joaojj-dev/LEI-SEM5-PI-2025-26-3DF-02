using Application.DTO;
using Domain.Model;

namespace Application.Mappers
{
    public static class StorageAreaMapper
    {
        public static StorageArea ToDomain(StorageAreaDTO dto)
        {
            return new StorageArea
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
        }

        public static StorageAreaDTO ToDTO(StorageArea domain)
        {
            return new StorageAreaDTO
            {
                Id = domain.Id,
                Name = domain.Name,
                Type = domain.Type,
                Location = domain.Location,
                MaxCapacity = domain.MaxCapacity,
                CurrentOccupancy = domain.CurrentOccupancy,
                ServedDocks = domain.ServedDocks,
                DistancesToDocks = domain.DistancesToDocks,
                ComplementaryInfo = domain.ComplementaryInfo
            };
        }
    }
}