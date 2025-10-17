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

    public RepresentativeDTO Create(CreateRepresentativeDTO dto)
    {
        var organization = _organizationRepository.GetById(new OrganizationId(dto.OrganizationId));
        if (organization == null)
        {
            throw new ArgumentException($"Organization with ID {dto.OrganizationId} does not exist.");
        }

        var rep = RepresentativeMapper.ToDomain(dto);
        var repSaved = _repository.Add(rep);
        return RepresentativeMapper.ToDTO(repSaved);
    }

    public void Update(long id, UpdateRepresentativeDTO dto)
    {
        var organization = _organizationRepository.GetById(new OrganizationId(dto.OrganizationId));
        if (organization == null)
        {
            throw new ArgumentException($"Organization with ID {dto.OrganizationId} does not exist.");
        }

        var rep = RepresentativeMapper.ToDomain(dto, id);
        _repository.Update(rep);
    }

    public void Deactivate(long id)
    {
        _repository.Deactivate(new RepresentativeId(id));
    }

    public void Activate(long id)
    {
        _repository.Activate(new RepresentativeId(id));
    }
}
