using Domain.Model;
using Domain.Model.StorageArea;

namespace Domain.Factory
{
    public class StorageAreaFactory : IStorageAreaFactory
    {
        public StorageArea NewStorageArea(
            SAid id,
            SAName name,
            StorageAreaType type,
            Location location,
            MaxCapacity maxCapacity,
            CurrentOccupancy currentOccupancy,
            ServedDocks servedDocks,
            DistancesToDocks distancesToDocks,
            ComplementaryInfo complementaryInfo)
        {
            return new StorageArea
            {
                Id = id,
                Name = name,
                Type = type,
                Location = location,
                MaxCapacity = maxCapacity,
                CurrentOccupancy = currentOccupancy,
                ServedDocks = servedDocks,
                DistancesToDocks = distancesToDocks,
                ComplementaryInfo = complementaryInfo
            };
        }
    }
}