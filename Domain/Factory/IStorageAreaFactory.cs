using Domain.Model;
using System.Collections.Generic;

namespace Domain.Factory
{
    public interface IStorageAreaFactory
    {
        StorageArea NewStorageArea(
            string name,
            string type,
            string location,
            int maxCapacity,
            int currentOccupancy,
            List<int> servedDocks,
            Dictionary<string, double> distancesToDocks,
            string complementaryInfo);
    }
}