using Application.DTO.Organization;

namespace Application.Services.Organization;

using Application.DTO.Representative;

public interface IOrganizationService
{
    OrganizationDTO? GetById(long id);
    IEnumerable<OrganizationDTO> GetAll();
    OrganizationDTO Create(CreateOrganizationDTO dto);
    void Update(long id, UpdateOrganizationDTO dto);
}
