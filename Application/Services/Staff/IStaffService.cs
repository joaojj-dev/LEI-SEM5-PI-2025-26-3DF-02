namespace Application.Services.Staff;

using Application.DTO.Staff;

public interface IStaffService
{
    Task<StaffDTO?> GetById(long id);
    Task<StaffDTO?> GetByMecanographicNumber(string mecanographicNumber);
    Task<IEnumerable<StaffDTO>> GetAll();
    Task<IEnumerable<StaffDTO>> SearchByFilters(string? id, string? name, string? status, string? qualification);
    Task<StaffDTO?> Create(CreateStaffDTO dto, List<string> errorMessages);
    Task<bool> Update(string mecanographicNumber, UpdateStaffDTO dto, List<string> errorMessages);
    Task<bool> Deactivate(string mecanographicNumber, List<string> errorMessages);
    Task<bool> Reactivate(string mecanographicNumber, List<string> errorMessages);
    Task<bool> Delete(long id, List<string> errorMessages);
}
