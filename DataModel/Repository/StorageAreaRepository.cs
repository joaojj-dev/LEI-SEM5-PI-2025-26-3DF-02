using DataModel.Mapper;
using Domain.IRepository;
using Domain.Model;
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

        public StorageArea GetById(int id)
        {
            var dataModel = _context.StorageAreas.Find(id);
            if (dataModel == null)
                return null;

            return StorageAreaMapper.ToDomain(dataModel);
        }


        public IEnumerable<StorageArea> GetAll()
        {
            return _context.StorageAreas
                .Select( StorageAreaMapper.ToDomain)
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
            var existing = _context.StorageAreas.Find(area.Id);
            if (existing != null)
            {
                existing.Name = area.Name;
                existing.Type = area.Type;
                existing.Location = area.Location;
                existing.MaxCapacity = area.MaxCapacity;
                existing.CurrentOccupancy = area.CurrentOccupancy;
                existing.ServedDocks = JsonConvert.SerializeObject(area.ServedDocks);
                existing.DistancesToDocks = JsonConvert.SerializeObject(area.DistancesToDocks);
                existing.ComplementaryInfo = area.ComplementaryInfo;

                _context.SaveChanges();
            }

        }
        
        public void Delete(StorageArea area)
        {
            var existing = _context.StorageAreas.Find(area.Id);
            if (existing != null)
            {
                _context.StorageAreas.Remove(existing);
                _context.SaveChanges();
            }
        }

    }
}