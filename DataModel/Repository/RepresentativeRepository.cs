using Domain.Model;
using Domain.IRepository;
using DataModel.Mapper;

namespace DataModel.Repository
{
    public class RepresentativeRepository : GenericRepository<Representative>, IRepresentativeRepository
    {
        private readonly AbsanteeContext _context;
        public RepresentativeRepository(AbsanteeContext context) : base(context)
        {
            _context = context;
        }
        public new Representative GetById(long id)
        {
            var data = _context.Representative.FirstOrDefault(r => r.Id == id);
            return data == null ? null : RepresentativeMapper.ToDomain(data);
        }
        public new IEnumerable<Representative> GetAll()
        {
            return _context.Representative.Select(RepresentativeMapper.ToDomain).ToList();
        }
        public new Representative Add(Representative representative)
        {
            var data = RepresentativeMapper.ToDataModel(representative);
            _context.Representative.Add(data);
            _context.SaveChanges();
            return RepresentativeMapper.ToDomain(data);
        }
        public new void Update(Representative representative)
        {
            var data = RepresentativeMapper.ToDataModel(representative);
            _context.Representative.Update(data);
            _context.SaveChanges();
        }
        public void Deactivate(long id)
        {
            var rep = _context.Representative.FirstOrDefault(r => r.Id == id);
            if (rep != null)
            {
                rep.IsActive = false;
                _context.SaveChanges();
            }
        }

        public void Activate(long id)
        {
            var rep = _context.Representative.FirstOrDefault(r => r.Id == id);
            if (rep != null)
            {
                rep.IsActive = true;
                _context.SaveChanges();
            }
        }
    }
}
