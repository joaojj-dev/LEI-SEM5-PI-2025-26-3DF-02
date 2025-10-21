namespace Domain.Factory;

using Domain.Model.PhysicalResource;
using Domain.Model.Qualification;

public class PhysicalResourceFactory : IPhysicalResourceFactory
{
    public PhysicalResource NewPhysicalResource(
        PhysicalResourceId? id,
        ResourceCode code,
        ResourceDescription description,
        ResourceKind kind,
        OperationalCapacity operationalCapacity,
        AssignedArea? assignedArea,
        ResourceStatus? status,
        SetupTime? setupTime,
        List<QualificationId>? qualificationRequirements)
    {
        return id == null
            ? new PhysicalResource(code, description, kind, operationalCapacity, assignedArea, status, setupTime, qualificationRequirements)
            : new PhysicalResource(id, code, description, kind, operationalCapacity, assignedArea, status, setupTime, qualificationRequirements);
    }
}

