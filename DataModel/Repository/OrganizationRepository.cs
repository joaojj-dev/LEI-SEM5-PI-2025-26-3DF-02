using Domain.Model;
using Domain.IRepository;
using DataModel.Mapper;
using DataModel.Model;
using Domain.Model.Organization;
using Microsoft.EntityFrameworkCore;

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
            var data = _context.Organizations
                .Include(o => o.Representatives)
                .Include(o => o.Staff)
                .FirstOrDefault(r => r.Id == id);
            return data == null ? null : OrganizationMapper.ToDomain(data);
        }

        public Organization GetById(OrganizationId id)
        {
            var data = _context.Organizations
                .Include(o => o.Representatives)
                .Include(o => o.Staff)
                .FirstOrDefault(r => r.Id == id.Value);
            return data == null ? null : OrganizationMapper.ToDomain(data);
        }

        public new IEnumerable<Organization> GetAll()
        {
            return _context.Organizations
                .Include(o => o.Representatives)
                .Include(o => o.Staff)
                .Select(OrganizationMapper.ToDomain)
                .ToList();
        }
        public new Organization Add(Organization org)
        {
            var data = OrganizationMapper.ToDataModel(org);
            var res = _context.Organizations.Add(data);
            _context.SaveChanges();
            return OrganizationMapper.ToDomain(res.Entity);
        }
        public void Update(Organization org)
        {
            var data = OrganizationMapper.ToDataModel(org);
            _context.Organizations.Update(data);
            _context.SaveChanges();
        }

        public bool Delete(long id)
        {
            var data = _context.Organizations
                .Include(o => o.Representatives)
                .Include(o => o.Staff)
                .FirstOrDefault(o => o.Id == id);

            if (data == null)
                return false;

            _context.Organizations.Remove(data);
            _context.SaveChanges();
            return true;
        }
    }
}
