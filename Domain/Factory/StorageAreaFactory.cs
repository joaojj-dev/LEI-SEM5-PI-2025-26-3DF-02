using Domain.Model;

namespace Domain.Factory
{
    public static class StorageAreaFactory
    {
        public static StorageArea Create(string type, string location, int maxCapacity, int currentOccupancy,
            List<int> servedDocks, Dictionary<string, double> distancesToDocks, string complementaryInfo)
        {
            // Aqui podes adicionar validações específicas
            return new StorageArea
            {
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