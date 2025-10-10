namespace Application.DTO.Representative
{
    public record RepresentativeDTO(
        long? Id,
        string Name,
        string CitizenId,
        string Nationality,
        string Email,
        long? Phone,
        bool IsActive
    );
}
