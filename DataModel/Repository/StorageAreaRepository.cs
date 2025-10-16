using DataModel.Mapper;
using Domain.IRepository;
using Domain.Model.StorageArea;
using Newtonsoft.Json;

namespace DataModel.Repository
{
    public class StorageAreaRepository : IStorageAreaRepository
    {
        private readonly AbsanteeContext _context;
        public StorageAreaRepository(AbsanteeContext context)
        {
            _context = context;
        }

        public StorageArea GetById(SAid id)
        {
            var dataModel = _context.StorageAreas.Find(id.Value);
            if (dataModel == null)
                return null;

            return StorageAreaMapper.ToDomain(dataModel);
        }

        public IEnumerable<StorageArea> GetAll()
        {
            return _context.StorageAreas
                .Select(StorageAreaMapper.ToDomain)
                .ToList();
        }

        public void Add(StorageArea area)
        {
            var dataModel = StorageAreaMapper.ToDataModel(area);
            _context.StorageAreas.Add(dataModel);
            _context.SaveChanges();
        }

        public void Update(StorageArea area)
        {
            var existing = _context.StorageAreas.Find(area.Id.Value);
            if (existing != null)
            {
                existing.Name = area.Name.Value;
                existing.Type = area.Type.Value;
                existing.Location = area.Location.Value;
                existing.MaxCapacity = area.MaxCapacity.Value;
                existing.CurrentOccupancy = area.CurrentOccupancy.Value;
                existing.ServedDocks = JsonConvert.SerializeObject(area.ServedDocks.Value);
                existing.DistancesToDocks = JsonConvert.SerializeObject(area.DistancesToDocks.Value);
                existing.ComplementaryInfo = area.ComplementaryInfo.Value;

                _context.SaveChanges();
            }
        }

        public void Delete(StorageArea area)
        {
            var existing = _context.StorageAreas.Find(area.Id.Value);
            if (existing != null)
            {
                _context.StorageAreas.Remove(existing);
                _context.SaveChanges();
            }
        }
    }
}