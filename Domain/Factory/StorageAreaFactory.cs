using Domain.Model;
using System.Collections.Generic;

namespace Domain.Factory
{
    public class StorageAreaFactory : IStorageAreaFactory
    {
        public StorageArea NewStorageArea(
            string name,
            string type,
            string location,
            int maxCapacity,
            int currentOccupancy,
            List<int> servedDocks,
            Dictionary<string, double> distancesToDocks,
            string complementaryInfo)
        {
            return new StorageArea
            {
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