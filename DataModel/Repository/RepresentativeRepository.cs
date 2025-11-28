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
            var existingData = _context.Representative.FirstOrDefault(r => r.Id == representative.Id.Value);
            if (existingData != null)
            {
                existingData.Name = representative.Name.Value;
                existingData.CitizenId = representative.CitizenId.Value;
                existingData.Nationality = representative.Nationality.Value;
                existingData.Email = representative.Email.Value;
                existingData.Phone = representative.Phone.Value;
                existingData.OrganizationId = representative.OrganizationId.Value;
                existingData.IsActive = representative.State.Value;
                
                _context.SaveChanges();
            }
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

        public bool Delete(RepresentativeId id)
        {
            var rep = _context.Representative.FirstOrDefault(r => r.Id == id.Value);
            if (rep == null) return false;

            _context.Representative.Remove(rep);
            _context.SaveChanges();
            return true;
        }

        public bool ExistsByEmail(string email)
        {
            return _context.Representative.Any(r => r.Email == email);
        }

        public bool ExistsByEmailExcludingId(long id, string email)
        {
            return _context.Representative.Any(r => r.Id != id && r.Email == email);
        }

        public bool ExistsByCitizenId(string citizenId)
        {
            return _context.Representative.Any(r => r.CitizenId == citizenId);
        }

        public bool ExistsByCitizenIdExcludingId(long id, string citizenId)
        {
            return _context.Representative.Any(r => r.Id != id && r.CitizenId == citizenId);
        }
        
        public bool ExistsByPhone(string phone)
        {
            return _context.Representative.Any(r => r.Phone == phone);
        }

        public bool ExistsByPhoneExcludingId(long id, string phone)
        {
            return _context.Representative.Any(r => r.Id != id && r.Phone == phone);
        }
    }
}
