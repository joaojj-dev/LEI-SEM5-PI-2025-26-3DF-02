namespace Application.Services.Representative;

using Application.DTO.Representative;

public interface IRepresentativeService
{
    RepresentativeDTO? GetById(long id);
    IEnumerable<RepresentativeDTO> GetAll();
    RepresentativeDTO? Create(CreateRepresentativeDTO dto, List<string> errorMessages);
    bool Update(long id, UpdateRepresentativeDTO dto, List<string> errorMessages);
    bool Deactivate(long id, List<string> errorMessages);
    bool Activate(long id, List<string> errorMessages);
}
