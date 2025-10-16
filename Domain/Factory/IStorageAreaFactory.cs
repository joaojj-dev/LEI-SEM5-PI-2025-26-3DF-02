using Domain.Model;
using Domain.Model.StorageArea;
using System.Collections.Generic;

namespace Domain.Factory
{
    public interface IStorageAreaFactory
    {
        StorageArea NewStorageArea(
            SAName name,
            StorageAreaType type,
            Location location,
            MaxCapacity maxCapacity,
            CurrentOccupancy currentOccupancy,
            ServedDocks servedDocks,
            DistancesToDocks distancesToDocks,
            ComplementaryInfo complementaryInfo);
    }
}