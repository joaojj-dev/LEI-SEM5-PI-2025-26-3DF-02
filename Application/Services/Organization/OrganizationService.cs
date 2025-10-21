using Application.DTO.Organization;
using Application.Mappers;
using Domain.Model.Organization;

namespace Application.Services.Organization;

using Domain.IRepository;

public class OrganizationService : IOrganizationService
{
    private readonly IOrganizationRepository _repository;
    private readonly IQualificationRepository _qualificationRepository;

    public OrganizationService(IOrganizationRepository repository, IQualificationRepository qualificationRepository)
    {
        _repository = repository;
        _qualificationRepository = qualificationRepository;
    }

    public async Task<OrganizationDTO?> GetById(long id)
    {
        var org = _repository.GetById(new OrganizationId(id));
        if (org == null) return null;
        
        var qualifications = await _qualificationRepository.GetAll();
        return OrganizationMapper.ToDto(org, qualifications);
    }

    public async Task<IEnumerable<OrganizationDTO>> GetAll()
    {
        var organizations = _repository.GetAll();
        var qualifications = await _qualificationRepository.GetAll();
        return organizations.Select(o => OrganizationMapper.ToDto(o, qualifications));
    }

    public async Task<OrganizationDTO> Create(CreateOrganizationDTO dto)
    {
        var rep = OrganizationMapper.ToDomain(dto);
        var repSaved = _repository.Add(rep);
        var qualifications = await _qualificationRepository.GetAll();
        return OrganizationMapper.ToDto(repSaved, qualifications);
    }

    public void Update(long id, UpdateOrganizationDTO dto)
    {
        var rep = OrganizationMapper.ToDomain(dto, id);
        _repository.Update(rep);
    }
}
