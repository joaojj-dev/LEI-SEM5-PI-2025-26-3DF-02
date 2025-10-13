namespace Application.Services.Representative;

using Domain.IRepository;
using Application.DTO.Representative;
using Application.Mappers;

public class RepresentativeService : IRepresentativeService
{
    private readonly IRepresentativeRepository _repository;

    public RepresentativeService(IRepresentativeRepository repository)
    {
        _repository = repository;
    }

    public RepresentativeDTO? GetById(long id)
    {
        var rep = _repository.GetById(id);
        return rep == null ? null : RepresentativeMapper.ToDTO(rep);
    }

    public IEnumerable<RepresentativeDTO> GetAll()
    {
        return _repository.GetAll().Select(RepresentativeMapper.ToDTO);
    }

    public RepresentativeDTO Create(RepresentativeDTO dto)
    {
        var rep = RepresentativeMapper.ToDomain(dto);
        var repSaved = _repository.Add(rep);
        return RepresentativeMapper.ToDTO(repSaved);
    }

    public void Update(RepresentativeDTO dto)
    {
        var rep = RepresentativeMapper.ToDomain(dto);
        _repository.Update(rep);
    }

    public void Deactivate(long id)
    {
        _repository.Deactivate(id);
    }

    public void Activate(long id)
    {
        _repository.Activate(id);
    }
}
