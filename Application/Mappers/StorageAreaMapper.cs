using Application.DTO;
using Domain.Model;
using Domain.Model.StorageArea;

namespace Application.Mappers
{
    public static class StorageAreaMapper
    {
        public static StorageArea ToDomain(StorageAreaDTO dto)
        {
            return new StorageArea
            {
                Id = new SAid(dto.Id),
                Name = new SAName(dto.Name),
                Type = new StorageAreaType(dto.Type),
                Location = new Location(dto.Location),
                MaxCapacity = new MaxCapacity(dto.MaxCapacity),
                CurrentOccupancy = new CurrentOccupancy(dto.CurrentOccupancy, dto.MaxCapacity),
                ServedDocks = new ServedDocks(dto.ServedDocks),
                DistancesToDocks = new DistancesToDocks(dto.DistancesToDocks),
                ComplementaryInfo = new ComplementaryInfo(dto.ComplementaryInfo)
            };
        }

        public static StorageAreaDTO ToDTO(StorageArea domain)
        {
            return new StorageAreaDTO
            {
                Id = domain.Id.Value,
                Name = domain.Name.Value,
                Type = domain.Type.Value,
                Location = domain.Location.Value,
                MaxCapacity = domain.MaxCapacity.Value,
                CurrentOccupancy = domain.CurrentOccupancy.Value,
                ServedDocks = domain.ServedDocks.Value,
                DistancesToDocks = domain.DistancesToDocks.Value,
                ComplementaryInfo = domain.ComplementaryInfo.Value
            };
        }
    }
}