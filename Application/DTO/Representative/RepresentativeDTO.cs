namespace Application.DTO.Representative
{
    public record RepresentativeDTO(
        long Id,
        string Name,
        string CitizenId,
        string Nationality,
        string Email,
        string Phone,
        bool IsActive
    );

    public record CreateRepresentativeDTO(
        string Name,
        string CitizenId,
        string Nationality,
        string Email,
        string Phone,
        bool IsActive = true
    );

    public record UpdateRepresentativeDTO(
        string Name,
        string CitizenId,
        string Nationality,
        string Email,
        string Phone,
        bool IsActive
    );
}
