/*using Domain.Model;
using Domain.IRepository;
using DataModel.Mapper;

namespace DataModel.Repository
{
    public class OrganizationRepository : GenericRepository<Organization>, IOrganizationRepository
    {
        private readonly AbsanteeContext _context;
        public OrganizationRepository(AbsanteeContext context) : base(context)
        {
            _context = context;
        }
        public Organization GetById(long id)
        {
            var data = _context.Organizations.FirstOrDefault(r => r.Id == id);
            return data == null ? null : OrganizationMapper.ToDomain(data);
        }
        public new IEnumerable<Organization> GetAll()
        {
            return _context.Organizations.Select(OrganizationMapper.ToDomain).ToList();
        }
        public new Organization Add(Organization org)
        {
            var data = OrganizationMapper.ToDataModel(org);
            _context.Organizations.Add(data);
            _context.SaveChanges();
            return OrganizationMapper.ToDomain(data);
        }
        public void Update(Organization org)
        {
            var data = OrganizationMapper.ToDataModel(org);
            _context.Organizations.Update(data);
            _context.SaveChanges();
        }
    }
}*/
