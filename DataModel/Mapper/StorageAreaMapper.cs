using Domain.Model;
using DataModel.Model;
using Newtonsoft.Json;
using Domain.Model.StorageArea;

namespace DataModel.Mapper
{
    public static class StorageAreaMapper
    {
        public static StorageAreaDataModel ToDataModel(StorageArea domain)
        {
            return new StorageAreaDataModel
            {
                Id = domain.Id.Value,
                Name = domain.Name.Value,
                Type = domain.Type.Value,
                Location = domain.Location.Value,
                MaxCapacity = domain.MaxCapacity.Value,
                CurrentOccupancy = domain.CurrentOccupancy.Value,
                ServedDocks = JsonConvert.SerializeObject(domain.ServedDocks.Value),
                DistancesToDocks = JsonConvert.SerializeObject(domain.DistancesToDocks.Value),
                ComplementaryInfo = domain.ComplementaryInfo.Value
            };
        }

        public static StorageArea ToDomain(StorageAreaDataModel dataModel)
        {
            return new StorageArea
            {
                Id = new SAid(dataModel.Id),
                Name = new SAName(dataModel.Name),
                Type = new StorageAreaType(dataModel.Type),
                Location = new Location(dataModel.Location),
                MaxCapacity = new MaxCapacity(dataModel.MaxCapacity),
                CurrentOccupancy = new CurrentOccupancy(dataModel.CurrentOccupancy, dataModel.MaxCapacity),
                ServedDocks = new ServedDocks(string.IsNullOrEmpty(dataModel.ServedDocks) ? new List<int>() : JsonConvert.DeserializeObject<List<int>>(dataModel.ServedDocks)),
                DistancesToDocks = new DistancesToDocks(string.IsNullOrEmpty(dataModel.DistancesToDocks) ? new Dictionary<string, double>() : JsonConvert.DeserializeObject<Dictionary<string, double>>(dataModel.DistancesToDocks)),
                ComplementaryInfo = new ComplementaryInfo(dataModel.ComplementaryInfo)
            };
        }
    }
}