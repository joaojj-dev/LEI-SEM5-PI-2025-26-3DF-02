using Application.DTO.Organization;
using Application.Mappers;
using Domain.Model.Organization;
using Microsoft.IdentityModel.Tokens;

namespace Application.Services.Organization;

using Domain.IRepository;

public class OrganizationService : IOrganizationService
{
    private readonly IOrganizationRepository _repository;
    private readonly IQualificationRepository _qualificationRepository;

    public OrganizationService(IOrganizationRepository repository, IRepresentativeRepository representativeRepository,IQualificationRepository qualificationRepository)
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
        // Validate that at least one representative is provided
        if (dto.Representatives.IsNullOrEmpty())
        {
            throw new ArgumentException("An organization must have at least one representative.");
        }
        
        // Check if organization with this TaxNumber already exists
        var existingOrg = _repository.GetAll()
            .FirstOrDefault(o => o.TaxNumber.Num == dto.TaxNumber);
        
        if (existingOrg != null)
        {
            throw new ArgumentException($"An organization with Tax Number '{dto.TaxNumber}' already exists (Id: {existingOrg.Id.Value}).");
        }
        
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

    public bool Delete(long id, List<string> errors)
    {
        var existing = _repository.GetById(new OrganizationId(id));
        if (existing == null)
        {
            errors.Add("Organization not found");
            return false;
        }

        var deleted = _repository.Delete(id);
        if (!deleted)
        {
            errors.Add("Failed to delete organization");
        }
        return deleted;
    }
}
