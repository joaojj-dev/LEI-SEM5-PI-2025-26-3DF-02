using DomainRepresentative = Domain.Model.Representative.Representative;
using Domain.Model.Representative;
using Domain.IRepository;
using DataModel.Mapper;

namespace DataModel.Repository
{
    public class RepresentativeRepository : GenericRepository<DomainRepresentative>, IRepresentativeRepository
    {
        private new readonly AbsanteeContext _context;
        public RepresentativeRepository(AbsanteeContext context) : base(context)
        {
            _context = context;
        }
        public DomainRepresentative GetById(RepresentativeId id)
        {
            var data = _context.Representative.FirstOrDefault(r => r.Id == id.Value);
            return data == null ? null : RepresentativeMapper.ToDomain(data);
        }
        public new IEnumerable<DomainRepresentative> GetAll()
        {
            return _context.Representative.Select(RepresentativeMapper.ToDomain).ToList();
        }
        public new DomainRepresentative Add(DomainRepresentative representative)
        {
            var data = RepresentativeMapper.ToDataModel(representative);
            _context.Representative.Add(data);
            _context.SaveChanges();
            return RepresentativeMapper.ToDomain(data);
        }
        public new void Update(DomainRepresentative representative)
        {
            var data = RepresentativeMapper.ToDataModel(representative);
            _context.Representative.Update(data);
            _context.SaveChanges();
        }
        public void Deactivate(RepresentativeId id)
        {
            var rep = _context.Representative.FirstOrDefault(r => r.Id == id.Value);
            if (rep != null)
            {
                rep.IsActive = false;
                _context.SaveChanges();
            }
        }

        public void Activate(RepresentativeId id)
        {
            var rep = _context.Representative.FirstOrDefault(r => r.Id == id.Value);
            if (rep != null)
            {
                rep.IsActive = true;
                _context.SaveChanges();
            }
        }
    }
}
