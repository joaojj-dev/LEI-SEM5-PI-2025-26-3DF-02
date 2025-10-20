using Domain.Model;
using Domain.IRepository;
using DataModel.Mapper;
using Domain.Model.Organization;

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
            var data = _context.Organizations.FirstOrDefault(r => r.Id.Value == id);
            return data == null ? null : OrganizationMapper.ToDomain(data);
        }

        public Organization GetById(OrganizationId id)
        {
            var data = _context.Organizations.FirstOrDefault(r => r.Id.Value == id.Value);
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
}
