using DataModel.Mapper;
using Domain.IRepository;
using Domain.Model.Staff;
using Microsoft.EntityFrameworkCore;

namespace DataModel.Repository
{
    public class StaffRepository : GenericRepository<Staff>, IStaffRepository
    {
        private new readonly AbsanteeContext _context;

        public StaffRepository(AbsanteeContext context) : base(context)
        {
            _context = context;
        }

        public Staff? GetById(StaffId id)
        {
            var data = _context.Staff.AsNoTracking().FirstOrDefault(s => s.Id == id.Value);
            return data == null ? null : StaffMapper.ToDomain(data);
        }

        public Staff? GetByMecanographicNumber(string mecanographicNumber)
        {
            var data = _context.Staff.AsNoTracking().FirstOrDefault(s => s.MecanographicNumber == mecanographicNumber);
            return data == null ? null : StaffMapper.ToDomain(data);
        }

        public new IEnumerable<Staff> GetAll()
        {
            return _context.Staff.AsNoTracking().Select(StaffMapper.ToDomain).ToList();
        }

        public IEnumerable<Staff> SearchByFilters(string? id, string? name, StaffStatus? status, string? qualification)
        {
            var query = _context.Staff.AsNoTracking().AsQueryable();

            if (!string.IsNullOrWhiteSpace(id))
            {
                if (long.TryParse(id, out var numericId))
                {
                    query = query.Where(s => s.Id == numericId || s.MecanographicNumber.Contains(id));
                }
                else
                {
                    query = query.Where(s => s.MecanographicNumber.Contains(id));
                }
            }

            if (!string.IsNullOrWhiteSpace(name))
                query = query.Where(s => s.ShortName.Contains(name));

            if (status.HasValue)
                query = query.Where(s => s.Status == (int)status.Value);

            if (!string.IsNullOrWhiteSpace(qualification))
            {
                if (long.TryParse(qualification, out var qualificationId))
                {
                    query = query.Where(s => 
                        s.Qualifications == qualificationId.ToString() ||
                        s.Qualifications.StartsWith(qualificationId + ",") ||
                        s.Qualifications.EndsWith("," + qualificationId) ||
                        s.Qualifications.Contains("," + qualificationId + ","));
                }
                else
                {
                    var matchingQualificationIds = _context.Qualifications
                        .Where(q => q.Name.Contains(qualification))
                        .Select(q => q.Id)
                        .ToList();

                    if (matchingQualificationIds.Any())
                    {
                        query = query.Where(s => matchingQualificationIds.Any(qId =>
                            s.Qualifications == qId.ToString() ||
                            s.Qualifications.StartsWith(qId + ",") ||
                            s.Qualifications.EndsWith("," + qId) ||
                            s.Qualifications.Contains("," + qId + ",")));
                    }
                    else
                    {
                        query = query.Where(s => false);
                    }
                }
            }

            return query.Select(StaffMapper.ToDomain).ToList();
        }

        public new Staff Add(Staff staff)
        {
            var data = StaffMapper.ToDataModel(staff);
            _context.Staff.Add(data);
            _context.SaveChanges();
            return StaffMapper.ToDomain(data);
        }

        public void Update(Staff staff)
        {
            var existingData = _context.Staff.Find(staff.Id.Value);
            
            if (existingData == null)
            {
                throw new InvalidOperationException("Staff member not found in database");
            }

            existingData.ShortName = staff.ShortName.Value;
            existingData.Email = staff.Email.Value;
            existingData.Phone = staff.Phone.Value;
            existingData.Qualifications = string.Join(",", staff.QualificationIds.Select(q => q.Value));
            existingData.OperationalWindow = OperationalWindowSerializer.Serialize(staff.OperationalWindow);
            existingData.Status = (int)staff.Status;

            _context.SaveChanges();
        }
        
        public bool ExistsByEmail(string email)
        {
            return _context.Staff.Any(s => s.Email == email);
        }

        public bool ExistsByEmailExcludingMecanographic(string mecanographicNumber, string email)
        {
            return _context.Staff.Any(s => s.MecanographicNumber != mecanographicNumber && s.Email == email);
        }

        public bool ExistsByPhone(string phone)
        {
            return _context.Staff.Any(s => s.Phone == phone);
        }

        public bool ExistsByPhoneExcludingMecanographic(string mecanographicNumber, string phone)
        {
            return _context.Staff.Any(s => s.MecanographicNumber != mecanographicNumber && s.Phone == phone);
        }

        public bool Delete(StaffId id)
        {
            var existing = _context.Staff.FirstOrDefault(s => s.Id == id.Value);
            if (existing == null) return false;
            _context.Staff.Remove(existing);
            _context.SaveChanges();
            return true;
        }

    }
}
