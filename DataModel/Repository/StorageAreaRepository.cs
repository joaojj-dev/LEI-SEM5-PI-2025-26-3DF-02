using DataModel.Mapper;
using Domain.IRepository;
using Domain.Model;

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
            // Mapeia de DataModel para Domain.Model conforme necessário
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
            var dataModel = StorageAreaMapper.ToDataModel(area);
            _context.StorageAreas.Update(dataModel);
            _context.SaveChanges();
        }
    }
}