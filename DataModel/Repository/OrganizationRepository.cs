using DomainOrganization = Domain.Model.Organization.Organization;
using Domain.Model.Organization;
using Domain.IRepository;
using DataModel.Mapper;
using Microsoft.EntityFrameworkCore;

namespace DataModel.Repository
{
    public class OrganizationRepository : GenericRepository<DomainOrganization>, IOrganizationRepository
    {
        private new readonly AbsanteeContext _context;
        
        public OrganizationRepository(AbsanteeContext context) : base(context)
        {
            _context = context;
        }
        
        public DomainOrganization GetById(OrganizationId id)
        {
            var data = _context.Organizations
                .Include(o => o.Representatives)
                .Include(o => o.Staff)
                .FirstOrDefault(r => r.Id == id.Value);
            return data == null ? null : OrganizationMapper.ToDomain(data);
        }
        
        public new IEnumerable<DomainOrganization> GetAll()
        {
            return _context.Organizations
                .Include(o => o.Representatives)
                .Include(o => o.Staff)
                .Select(OrganizationMapper.ToDomain)
                .ToList();
        }
        
        public new DomainOrganization Add(DomainOrganization org)
        {
            var data = OrganizationMapper.ToDataModel(org);
            _context.Organizations.Add(data);
            _context.SaveChanges();
            
            var saved = _context.Organizations
                .Include(o => o.Representatives)
                .Include(o => o.Staff)
                .FirstOrDefault(o => o.Id == data.Id);
            return saved == null ? null : OrganizationMapper.ToDomain(saved);
        }
        
        public new void Update(DomainOrganization org)
        {
            var data = OrganizationMapper.ToDataModel(org);
            _context.Organizations.Update(data);
            _context.SaveChanges();
        }
    }
}
