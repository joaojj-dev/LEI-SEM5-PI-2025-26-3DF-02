namespace Application.Services.Representative;

using Application.DTO.Representative;
using Domain.Model;

public interface IRepresentativeService
{
    RepresentativeDTO? GetById(long id);
    IEnumerable<RepresentativeDTO> GetAll();
    RepresentativeDTO Create(RepresentativeDTO dto);
    void Update(RepresentativeDTO dto);
    void Deactivate(long id);
    void Activate(long id);
}
