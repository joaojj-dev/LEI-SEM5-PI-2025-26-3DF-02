namespace Application.Services.Staff;

using Application.DTO.Staff;
using Application.Mappers;
using Domain.IRepository;
using Domain.Model;
using Domain.Model.Organization;
using Domain.Model.Staff;
using Domain.Model.Representative;
using Domain.Model.Qualification;

public class StaffService : IStaffService
{
    private readonly IStaffRepository _repository;
    private readonly IOrganizationRepository _organizationRepository;
    private readonly IQualificationRepository _qualificationRepository;

    public StaffService(IStaffRepository repository, IOrganizationRepository organizationRepository, IQualificationRepository qualificationRepository)
    {
        _repository = repository;
        _organizationRepository = organizationRepository;
        _qualificationRepository = qualificationRepository;
    }

    public async Task<StaffDTO?> GetById(long id)
    {
        var staff = _repository.GetById(new StaffId(id));
        if (staff == null) return null;
        
        var qualifications = await _qualificationRepository.GetAll();
        return StaffMapper.ToDTO(staff, qualifications);
    }

    public async Task<StaffDTO?> GetByMecanographicNumber(string mecanographicNumber)
    {
        var staff = _repository.GetByMecanographicNumber(mecanographicNumber);
        if (staff == null) return null;
        
        var qualifications = await _qualificationRepository.GetAll();
        return StaffMapper.ToDTO(staff, qualifications);
    }

    public async Task<IEnumerable<StaffDTO>> GetAll()
    {
        var staffList = _repository.GetAll();
        var qualifications = await _qualificationRepository.GetAll();
        return staffList.Select(s => StaffMapper.ToDTO(s, qualifications));
    }

    public async Task<IEnumerable<StaffDTO>> SearchByFilters(string? id, string? name, string? status, string? qualification)
    {
        StaffStatus? statusEnum = null;
        if (!string.IsNullOrWhiteSpace(status) && Enum.TryParse<StaffStatus>(status, true, out var parsedStatus))
            statusEnum = parsedStatus;

        var staffList = _repository.SearchByFilters(id, name, statusEnum, qualification);
        var qualifications = await _qualificationRepository.GetAll();
        return staffList.Select(s => StaffMapper.ToDTO(s, qualifications));
    }

    public async Task<StaffDTO?> Create(CreateStaffDTO dto, List<string> errorMessages)
    {
        try
        {
            var organization = _organizationRepository.GetById(new OrganizationId(dto.OrganizationId));
            if (organization == null)
            {
                errorMessages.Add("Organization not found");
                return null;
            }

            if (_repository.ExistsByEmail(dto.Email))
            {
                errorMessages.Add("A staff member with the same email already exists.");
                return null;
            }

            if (_repository.ExistsByPhone(dto.Phone))
            {
                errorMessages.Add("A staff member with the same phone number already exists.");
                return null;
            }

            var staff = StaffMapper.ToDomain(dto);
            var staffSaved = _repository.Add(staff);
            var qualifications = await _qualificationRepository.GetAll();
            return StaffMapper.ToDTO(staffSaved, qualifications);
        }
        catch (ArgumentException ex)
        {
            errorMessages.Add(ex.Message);
            return null;
        }
        catch (Exception ex)
        {
            errorMessages.Add($"An error occurred while creating the staff member: {ex.Message}");
            return null;
        }
    }

    public async Task<bool> Update(string mecanographicNumber, UpdateStaffDTO dto, List<string> errorMessages)
    {
        try
        {
            var staff = _repository.GetByMecanographicNumber(mecanographicNumber);
            if (staff == null)
            {
                errorMessages.Add("Staff member not found");
                return false;
            }

            if (_repository.ExistsByEmailExcludingMecanographic(mecanographicNumber, dto.Email))
            {
                errorMessages.Add("Another staff member with the same email already exists.");
                return false;
            }

            if (_repository.ExistsByPhoneExcludingMecanographic(mecanographicNumber, dto.Phone))
            {
                errorMessages.Add("Another staff member with the same phone number already exists.");
                return false;
            }

            var operationalWindow = OperationalWindowMapper.ToDomain(dto.OperationalWindow);

            staff.UpdateDetails(
                new ShortName(dto.ShortName),
                new Email(dto.Email),
                new Phone(dto.Phone),
                dto.QualificationIds?.Select(id => new QualificationId(id)).ToList(),
                operationalWindow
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

    public async Task<bool> Deactivate(string mecanographicNumber, List<string> errorMessages)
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
            errorMessages.Add("An error occurred while deactivating the staff member: {ex.Message}");
            return false;
        }
    }

    public async Task<bool> Reactivate(string mecanographicNumber, List<string> errorMessages)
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

    public Task<bool> Delete(long id, List<string> errorMessages)
    {
        var staff = _repository.GetById(new StaffId(id));
        if (staff == null)
        {
            errorMessages.Add("Staff member not found");
            return Task.FromResult(false);
        }

        var deleted = _repository.Delete(new StaffId(id));
        if (!deleted)
        {
            errorMessages.Add("Failed to delete staff member");
        }
        return Task.FromResult(deleted);
    }
}
