using Application.DTO.Representative;
using Application.DTO.Staff;

namespace Application.DTO.Organization
{
    public record OrganizationDTO(
        long Id,
        string LegalName,
        string AlternateName,
        string TaxNumber,
        string IdSao,
        List<RepresentativeDTO> Representatives,
        List<StaffDTO> Staff
    );

    public record CreateOrganizationDTO(
        string LegalName,
        string AlternateName,
        string TaxNumber,
        string IdSao,
        List<RepresentativeDTO> Representatives
    );

    public record UpdateOrganizationDTO(
        string LegalName,
        string AlternateName,
        string TaxNumber,
        string IdSao,
        List<RepresentativeDTO> Representatives
    );
}
