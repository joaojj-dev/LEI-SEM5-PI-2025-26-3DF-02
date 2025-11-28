namespace Domain.IRepository;

using Domain.Model.PhysicalResource;

public interface IPhysicalResourceRepository
{
    PhysicalResource? GetById(PhysicalResourceId id);
    PhysicalResource? GetByCode(ResourceCode code);
    IEnumerable<PhysicalResource> GetAll();
    IEnumerable<PhysicalResource> SearchResources(string? code, string? description, ResourceKind? kind, ResourceStatus? status);
    PhysicalResource Add(PhysicalResource resource);
    PhysicalResource Update(PhysicalResource resource);
    bool Delete(PhysicalResourceId id);
}

