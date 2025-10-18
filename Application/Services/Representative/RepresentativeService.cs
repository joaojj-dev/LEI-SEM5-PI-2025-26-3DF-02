using Application.Mappers;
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
        _repository = repository;
        _organizationRepository = organizationRepository;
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
        try
        {
            var organization = _organizationRepository.GetById(new OrganizationId(dto.OrganizationId));
            if (organization == null)
            {
                errorMessages.Add("Organization not found");
                return null;
            }

            var rep = RepresentativeMapper.ToDomain(dto);
            var repSaved = _repository.Add(rep);
            return RepresentativeMapper.ToDTO(repSaved);
        }
        catch (ArgumentException ex)
        {
            errorMessages.Add(ex.Message);
            return null;
        }
        catch (Exception)
        {
            errorMessages.Add("An error occurred while creating the representative");
            return null;
        }
    }

    public bool Update(long id, UpdateRepresentativeDTO dto, List<string> errorMessages)
    {
        try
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

            var rep = RepresentativeMapper.ToDomain(dto, id);
            _repository.Update(rep);
            return true;
        }
        catch (ArgumentException ex)
        {
            errorMessages.Add(ex.Message);
            return false;
        }
        catch (Exception)
        {
            errorMessages.Add("An error occurred while updating the representative");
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
        catch (Exception)
        {
            errorMessages.Add("An error occurred while deactivating the representative");
            return false;
        }
    }

    public bool Activate(long id, List<string> errorMessages)
    {
        try
        {
            var rep = _repository.GetById(new RepresentativeId(id));
            if (rep == null)
            {
                errorMessages.Add("Representative not found");
                return false;
            }

            _repository.Activate(new RepresentativeId(id));
            return true;
        }
        catch (Exception)
        {
            errorMessages.Add("An error occurred while activating the representative");
            return false;
        }
    }
}
