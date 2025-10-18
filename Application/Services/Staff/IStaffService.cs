namespace Application.Services.Staff;

using Application.DTO.Staff;

public interface IStaffService
{
    StaffDTO? GetById(long id);
    StaffDTO? GetByMecanographicNumber(string mecanographicNumber);
    IEnumerable<StaffDTO> GetAll();
    IEnumerable<StaffDTO> SearchByFilters(string? id, string? name, string? status, string? qualification);
    StaffDTO? Create(CreateStaffDTO dto, List<string> errorMessages);
    bool Update(string mecanographicNumber, UpdateStaffDTO dto, List<string> errorMessages);
    bool Deactivate(string mecanographicNumber, List<string> errorMessages);
    bool Reactivate(string mecanographicNumber, List<string> errorMessages);
}
