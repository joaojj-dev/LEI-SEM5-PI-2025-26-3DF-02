using Application.Mappers;
using Domain.Model;
using Domain.Model.Representative;
using Domain.Model.Organization;

namespace Application.Services.Representative;

using Domain.IRepository;
using Application.DTO.Representative;

public class RepresentativeService : IRepresentativeService
{
    private readonly IRepresentativeRepository _repository;
    private readonly IOrganizationRepository _organizationRepository;

    public RepresentativeService(IRepresentativeRepository repository, IOrganizationRepository organizationRepository)
    {
        _repository = repository ?? throw new ArgumentNullException(nameof(repository));
        _organizationRepository = organizationRepository ?? throw new ArgumentNullException(nameof(organizationRepository));
    }

    public RepresentativeDTO? GetById(long id)
    {
        var rep = _repository.GetById(new RepresentativeId(id));
        return rep == null ? null : RepresentativeMapper.ToDTO(rep);
    }

    public IEnumerable<RepresentativeDTO> GetAll()
    {
        return _repository.GetAll().Select(RepresentativeMapper.ToDTO);
    }

    public RepresentativeDTO? Create(CreateRepresentativeDTO dto, List<string> errorMessages)
    {
        var organization = _organizationRepository.GetById(new OrganizationId(dto.OrganizationId));
        if (organization == null)
        {
            errorMessages.Add("Organization not found");
            return null;
        }

        // Check if representative already exists with same email
        if (_repository.ExistsByEmail(dto.Email))
        {
            errorMessages.Add("Representative with same email already exists");
            return null;
        }

        // Check if representative already exists with same citizen ID
        if (_repository.ExistsByCitizenId(dto.CitizenId))
        {
            errorMessages.Add("Representative with same citizen ID already exists");
            return null;
        }

        // Check if representative already exists with same phone
        if (_repository.ExistsByPhone(dto.Phone))
        {
            errorMessages.Add("Representative with same phone already exists");
            return null;
        }

        try
        {
            var rep = RepresentativeMapper.ToDomain(dto);
            var repSaved = _repository.Add(rep);
            return RepresentativeMapper.ToDTO(repSaved);
        }
        catch (ArgumentException ex)
        {
            errorMessages.Add(ex.Message);
            return null;
        }
        catch (Exception ex)
        {
            errorMessages.Add($"An error occurred while creating the representative: {ex.Message}");
            return null;
        }
    }

    public bool Update(long id, UpdateRepresentativeDTO dto, List<string> errorMessages)
    {
        var existingRep = _repository.GetById(new RepresentativeId(id));
        if (existingRep == null)
        {
            errorMessages.Add("Representative not found");
            return false;
        }

        var organization = _organizationRepository.GetById(new OrganizationId(dto.OrganizationId));
        if (organization == null)
        {
            errorMessages.Add("Organization not found");
            return false;
        }

        // Check if another representative exists with same email
        if (_repository.ExistsByEmailExcludingId(id, dto.Email))
        {
            errorMessages.Add("Another representative with same email already exists");
            return false;
        }

        // Check if another representative exists with same citizen ID
        if (_repository.ExistsByCitizenIdExcludingId(id, dto.CitizenId))
        {
            errorMessages.Add("Another representative with same citizen ID already exists");
            return false;
        }

        // Check if another representative exists with same phone
        if (_repository.ExistsByPhoneExcludingId(id, dto.Phone))
        {
            errorMessages.Add("Another representative with same phone already exists");
            return false;
        }

        try
        {
            existingRep.Update(
                new Name(dto.Name),
                new CitizenId(dto.CitizenId),
                new Nationality(dto.Nationality),
                new Email(dto.Email),
                new Phone(dto.Phone),
                new OrganizationId(dto.OrganizationId),
                new State(dto.IsActive));

            _repository.Update(existingRep);
            return true;
        }
        catch (ArgumentException ex)
        {
            errorMessages.Add(ex.Message);
            return false;
        }
        catch (Exception ex)
        {
            errorMessages.Add($"An error occurred while updating the representative: {ex.Message}");
            return false;
        }
    }

    public bool Deactivate(long id, List<string> errorMessages)
    {
        try
        {
            var rep = _repository.GetById(new RepresentativeId(id));
            if (rep == null)
            {
                errorMessages.Add("Representative not found");
                return false;
            }

            _repository.Deactivate(new RepresentativeId(id));
            return true;
        }
        catch (Exception ex)
        {
            errorMessages.Add($"An error occurred while deactivating the representative: {ex.Message}");
            return false;
        }
    }

    public bool Delete(long id, List<string> errorMessages)
    {
        var existing = _repository.GetById(new RepresentativeId(id));
        if (existing == null)
        {
            errorMessages.Add("Representative not found");
            return false;
        }

        var deleted = _repository.Delete(new RepresentativeId(id));
        if (!deleted)
        {
            errorMessages.Add("Failed to delete representative");
        }
        return deleted;
    }
}
