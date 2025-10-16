using Application.DTO.Organization;
using Application.Mappers;

namespace Application.Services.Organization;

using Domain.IRepository;
using Application.DTO.Representative;

public class OrganizationService : IOrganizationService
{
    private readonly IOrganizationRepository _repository;

    public OrganizationService(IOrganizationRepository repository)
    {
        _repository = repository;
    }

    public OrganizationDTO? GetById(long id)
    {
        var org = _repository.GetById(id);
        return org == null ? null : OrganizationMapper.ToDto(org);
    }

    public IEnumerable<OrganizationDTO> GetAll()
    {
        return _repository.GetAll().Select(OrganizationMapper.ToDto);
    }

    public OrganizationDTO Create(CreateOrganizationDTO dto)
    {
        var rep = OrganizationMapper.ToDomain(dto);
        var repSaved = _repository.Add(rep);
        return OrganizationMapper.ToDto(repSaved);
    }

    public void Update(long id, UpdateOrganizationDTO dto)
    {
        var rep = OrganizationMapper.ToDomain(dto, id);
        _repository.Update(rep);
    }
}
