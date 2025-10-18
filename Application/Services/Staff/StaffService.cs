namespace Application.Services.Staff;

using Application.DTO.Staff;
using Application.Mappers;
using Domain.IRepository;
using Domain.Model;
using Domain.Model.Organization;
using Domain.Model.Staff;
using Domain.Model.Representative;

public class StaffService : IStaffService
{
    private readonly IStaffRepository _repository;
    private readonly IOrganizationRepository _organizationRepository;

    public StaffService(IStaffRepository repository, IOrganizationRepository organizationRepository)
    {
        _repository = repository;
        _organizationRepository = organizationRepository;
    }

    public StaffDTO? GetById(long id)
    {
        var staff = _repository.GetById(new StaffId(id));
        return staff == null ? null : StaffMapper.ToDTO(staff);
    }

    public StaffDTO? GetByMecanographicNumber(string mecanographicNumber)
    {
        var staff = _repository.GetByMecanographicNumber(mecanographicNumber);
        return staff == null ? null : StaffMapper.ToDTO(staff);
    }

    public IEnumerable<StaffDTO> GetAll()
    {
        return _repository.GetAll().Select(StaffMapper.ToDTO);
    }

    public IEnumerable<StaffDTO> SearchByFilters(string? id, string? name, string? status, string? qualification)
    {
        StaffStatus? statusEnum = null;
        if (!string.IsNullOrWhiteSpace(status) && Enum.TryParse<StaffStatus>(status, true, out var parsedStatus))
            statusEnum = parsedStatus;

        var staffList = _repository.SearchByFilters(id, name, statusEnum, qualification);
        return staffList.Select(StaffMapper.ToDTO);
    }

    public StaffDTO? Create(CreateStaffDTO dto, List<string> errorMessages)
    {
        try
        {
            var organization = _organizationRepository.GetById(new OrganizationId(dto.OrganizationId));
            if (organization == null)
            {
                errorMessages.Add("Organization not found");
                return null;
            }

            var staff = StaffMapper.ToDomain(dto);
            var staffSaved = _repository.Add(staff);
            return StaffMapper.ToDTO(staffSaved);
        }
        catch (ArgumentException ex)
        {
            errorMessages.Add(ex.Message);
            return null;
        }
        catch (Exception ex)
        {
            errorMessages.Add("An error occurred while creating the staff member: {ex.Message}");
            return null;
        }
    }

    public bool Update(string mecanographicNumber, UpdateStaffDTO dto, List<string> errorMessages)
    {
        try
        {
            var staff = _repository.GetByMecanographicNumber(mecanographicNumber);
            if (staff == null)
            {
                errorMessages.Add("Staff member not found");
                return false;
            }

            staff.UpdateDetails(
                new ShortName(dto.ShortName),
                new Email(dto.Email),
                new Phone(dto.Phone),
                dto.Qualifications.Select(q => new Qualification(q)).ToList()
            );

            _repository.Update(staff);
            return true;
        }
        catch (ArgumentException ex)
        {
            errorMessages.Add(ex.Message);
            return false;
        }
        catch (Exception ex)
        {
            errorMessages.Add($"An error occurred while updating the staff member: {ex.Message}");
            return false;
        }
    }

    public bool Deactivate(string mecanographicNumber, List<string> errorMessages)
    {
        try
        {
            var staff = _repository.GetByMecanographicNumber(mecanographicNumber);
            if (staff == null)
            {
                errorMessages.Add("Staff member not found");
                return false;
            }

            staff.Deactivate();
            _repository.Update(staff);
            return true;
        }
        catch (ArgumentException ex)
        {
            errorMessages.Add(ex.Message);
            return false;
        }
        catch (Exception ex)
        {
            errorMessages.Add($"An error occurred while deactivating the staff member: {ex.Message}");
            return false;
        }
    }

    public bool Reactivate(string mecanographicNumber, List<string> errorMessages)
    {
        try
        {
            var staff = _repository.GetByMecanographicNumber(mecanographicNumber);
            if (staff == null)
            {
                errorMessages.Add("Staff member not found");
                return false;
            }

            staff.Reactivate();
            _repository.Update(staff);
            return true;
        }
        catch (ArgumentException ex)
        {
            errorMessages.Add(ex.Message);
            return false;
        }
        catch (Exception ex)
        {
            errorMessages.Add("An error occurred while reactivating the staff member: {ex.Message}");
            return false;
        }
    }
}
