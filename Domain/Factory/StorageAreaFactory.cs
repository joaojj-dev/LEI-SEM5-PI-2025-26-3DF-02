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
            var docks = servedDocks?.Value;
            var distancesMap = distancesToDocks?.Value;

            if (docks == null || docks.Count == 0)
                throw new ArgumentException("Invalid served docks.");

            if (distancesMap == null || distancesMap.Count == 0)
                throw new ArgumentException("Invalid distances to docks.");

            if (docks.Count != distancesMap.Count)
                throw new ArgumentException("Number of served docks must match number of distance entries.");

            foreach (var dockId in docks)
            {
                var key = $"Dock {dockId}";
                if (!distancesMap.ContainsKey(key))
                    throw new ArgumentException($"Missing distance for dock '{key}'.");
            }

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