using RepresentativeEntity = Domain.Model.Representative.Representative;
using StaffEntity = Domain.Model.Staff.Staff;
namespace Application.DTO.Organization
{
    public record OrganizationDTO(
        long Id,
        string LegalName,
        string AlternateName,
        string TaxNumber,
        string IdSao,
        List<RepresentativeEntity> Representatives,
        List<StaffEntity> Staff
        );

    public record CreateOrganizationDTO(
        long Id,
        string LegalName,
        string AlternateName,
        string TaxNumber,
        string IdSao,
        List<RepresentativeEntity> Representatives,
        List<StaffEntity> Staff
    );

    public record UpdateOrganizationDTO(
        long Id,
        string LegalName,
        string AlternateName,
        string TaxNumber,
        string IdSao,
        List<RepresentativeEntity> Representatives,
        List<StaffEntity> Staff
    );
}
