using Application.DTO.Representative;
using Domain.Model;

namespace Application.Mappers
{
    public static class RepresentativeMapper
    {
        public static RepresentativeDTO ToDTO(Representative rep)
        {
            long? phoneLong = null;
            if (long.TryParse(rep.Phone.Value, out var parsed))
                phoneLong = parsed;
            return new RepresentativeDTO(
                rep.Id,
                rep.Name.Value,
                rep.CitizenId.Value,
                rep.Nationality.Value,
                rep.Email.Value,
                phoneLong,
                rep.IsActive
            );
        }

        public static Representative ToDomain(RepresentativeDTO dto)
        {
            return new Representative
            {
                Id = dto.Id ?? 0,
                Name = new Name(dto.Name),
                CitizenId = new CitizenId(dto.CitizenId),
                Nationality = new Nationality(dto.Nationality),
                Email = new Email(dto.Email),
                Phone = new Phone(dto.Phone?.ToString() ?? string.Empty),
                IsActive = dto.IsActive
            };
        }
    }
}
