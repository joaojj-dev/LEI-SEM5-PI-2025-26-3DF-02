namespace Application.Services.PhysicalResource;

using Application.DTO.PhysicalResource;

public interface IPhysicalResourceService
{
    PhysicalResourceDto RegisterPhysicalResource(CreatePhysicalResourceDto dto);
    PhysicalResourceDto UpdatePhysicalResource(string code, UpdatePhysicalResourceDto dto);
    PhysicalResourceDto DeactivatePhysicalResource(string code);
    PhysicalResourceDto ReactivatePhysicalResource(string code);
    PhysicalResourceDto SetUnderMaintenance(string code);
    PhysicalResourceDto GetByCode(string code);
    PhysicalResourceDto? GetById(long id);
    IEnumerable<PhysicalResourceDto> Search(string? code, string? description, string? kind, string? status);
    IEnumerable<PhysicalResourceDto> GetAll();
}

