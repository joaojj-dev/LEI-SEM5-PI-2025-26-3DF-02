namespace Application.DTO.Organization
{
    public record OrganizationDTO(
        long Id,
        string LegalName,
        string AlternateName,
        string TaxNumber,
        string IdSao,
        List<Domain.Model.Representative> Representatives
    );

    public record CreateOrganizationDTO(
        long Id,
        string LegalName,
        string AlternateName,
        string TaxNumber,
        string IdSao,
        List<Domain.Model.Representative> Representatives
    );

    public record UpdateOrganizationDTO(
        long Id,
        string LegalName,
        string AlternateName,
        string TaxNumber,
        string IdSao,
        List<Domain.Model.Representative> Representatives
    );
}
