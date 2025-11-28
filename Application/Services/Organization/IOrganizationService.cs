using Application.DTO.Organization;

namespace Application.Services.Organization;

using Application.DTO.Representative;

public interface IOrganizationService
{
    Task<OrganizationDTO?> GetById(long id);
    Task<IEnumerable<OrganizationDTO>> GetAll();
    Task<OrganizationDTO> Create(CreateOrganizationDTO dto);
    void Update(long id, UpdateOrganizationDTO dto);
    bool Delete(long id, List<string> errors);
}
