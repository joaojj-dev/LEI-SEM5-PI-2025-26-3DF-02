namespace Domain.Factory;

using Domain.Model.PhysicalResource;
using Domain.Model.Qualification;

public interface IPhysicalResourceFactory
{
    PhysicalResource NewPhysicalResource(
        PhysicalResourceId? id,
        ResourceCode code,
        ResourceDescription description,
        ResourceKind kind,
        OperationalCapacity operationalCapacity,
        AssignedArea? assignedArea,
        ResourceStatus? status,
        SetupTime? setupTime,
        List<QualificationId>? qualificationRequirements);
}

