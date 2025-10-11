using Domain.Model;
using DataModel.Model;
using Newtonsoft.Json;

namespace DataModel.Mapper
{
    public static class StorageAreaMapper
    {
        public static StorageAreaDataModel ToDataModel(StorageArea domain)
        {
            return new StorageAreaDataModel
            {
                Id = domain.Id,
                Name = domain.Name,
                Type = domain.Type,
                Location = domain.Location,
                MaxCapacity = domain.MaxCapacity,
                CurrentOccupancy = domain.CurrentOccupancy,
                ServedDocks = JsonConvert.SerializeObject(domain.ServedDocks),
                DistancesToDocks = JsonConvert.SerializeObject(domain.DistancesToDocks),
                ComplementaryInfo = domain.ComplementaryInfo
            };
        }

        public static StorageArea ToDomain(StorageAreaDataModel dataModel)
        {
            return new StorageArea
            {
                Id = dataModel.Id,
                Name = dataModel.Name,
                Type = dataModel.Type,
                Location = dataModel.Location,
                MaxCapacity = dataModel.MaxCapacity,
                CurrentOccupancy = dataModel.CurrentOccupancy,
                ServedDocks = string.IsNullOrEmpty(dataModel.ServedDocks) ? new List<int>() : JsonConvert.DeserializeObject<List<int>>(dataModel.ServedDocks),
                DistancesToDocks = string.IsNullOrEmpty(dataModel.DistancesToDocks) ? new Dictionary<string, double>() : JsonConvert.DeserializeObject<Dictionary<string, double>>(dataModel.DistancesToDocks),
                ComplementaryInfo = dataModel.ComplementaryInfo
            };
        }
    }
}