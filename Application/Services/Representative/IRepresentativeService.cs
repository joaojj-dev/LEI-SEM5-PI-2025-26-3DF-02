namespace Application.Services.Representative;

using Application.DTO.Representative;

public interface IRepresentativeService
{
    RepresentativeDTO? GetById(long id);
    IEnumerable<RepresentativeDTO> GetAll();
    RepresentativeDTO Create(CreateRepresentativeDTO dto);
    void Update(long id, UpdateRepresentativeDTO dto);
    void Deactivate(long id);
    void Activate(long id);
}
