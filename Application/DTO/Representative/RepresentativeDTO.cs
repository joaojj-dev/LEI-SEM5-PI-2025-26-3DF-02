namespace Application.DTO.Representative
{
    public record RepresentativeDTO(
        long Id,
        string Name,
        string CitizenId,
        string Nationality,
        string Email,
        string Phone,
        long OrganizationId,
        bool IsActive
    );

    public record CreateRepresentativeDTO(
        string Name,
        string CitizenId,
        string Nationality,
        string Email,
        string Phone,
        long OrganizationId,
        bool IsActive = true
    );

    public record UpdateRepresentativeDTO(
        string Name,
        string CitizenId,
        string Nationality,
        string Email,
        string Phone,
        long OrganizationId,
        bool IsActive
    );
}
