namespace Domain.IRepository;

using Domain.Model;
using Domain.Model.Staff;

public interface IStaffRepository
{
    Staff? GetById(StaffId id);
    Staff? GetByMecanographicNumber(string mecanographicNumber);
    IEnumerable<Staff> GetAll();
    IEnumerable<Staff> SearchByFilters(string? id, string? name, StaffStatus? status, string? qualification);
    Staff Add(Staff staff);
    void Update(Staff staff);
    bool Delete(StaffId id);
    bool ExistsByEmail(string email);
    bool ExistsByEmailExcludingMecanographic(string mecanographicNumber, string email);
    bool ExistsByPhone(string phone);
    bool ExistsByPhoneExcludingMecanographic(string mecanographicNumber, string phone);
}
