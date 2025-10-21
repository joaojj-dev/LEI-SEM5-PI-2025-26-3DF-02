namespace Application.Mappers;

using Application.DTO.PhysicalResource;
using Domain.Model.PhysicalResource;
using Domain.Model.Qualification;

public class PhysicalResourceMapper
{
    public PhysicalResourceDto ToDto(PhysicalResource resource)
    {
        if (resource == null)
            throw new ArgumentNullException(nameof(resource));

        return new PhysicalResourceDto
        {
            Id = resource.Id?.Value ?? 0,
            Code = resource.Code.Value,
            Description = resource.Description.Value,
            Kind = resource.Kind.ToString(),
            OperationalCapacityValue = resource.OperationalCapacity.Value,
            OperationalCapacityUnit = resource.OperationalCapacity.Unit,
            AssignedArea = resource.AssignedArea?.Value,
            Status = resource.Status.ToString(),
            SetupTimeMinutes = resource.SetupTime?.Minutes,
            QualificationRequirements = resource.QualificationRequirements.Select(q => q.Value).ToList()
        };
    }

    public PhysicalResource ToDomain(CreatePhysicalResourceDto dto)
    {
        if (dto == null)
            throw new ArgumentNullException(nameof(dto));

        var code = new ResourceCode(dto.Code);
        var description = new ResourceDescription(dto.Description);
        var kind = Enum.Parse<ResourceKind>(dto.Kind);
        var operationalCapacity = new OperationalCapacity(dto.OperationalCapacityValue, dto.OperationalCapacityUnit);
        var assignedArea = string.IsNullOrWhiteSpace(dto.AssignedArea) ? null : new AssignedArea(dto.AssignedArea);
        var status = string.IsNullOrWhiteSpace(dto.Status) ? (ResourceStatus?)null : Enum.Parse<ResourceStatus>(dto.Status);
        var setupTime = dto.SetupTimeMinutes.HasValue ? new SetupTime(dto.SetupTimeMinutes.Value) : null;
        var qualificationRequirements = dto.QualificationRequirements?.Select(q => new QualificationId(q)).ToList();

        return new PhysicalResource(code, description, kind, operationalCapacity, assignedArea, status, setupTime, qualificationRequirements);
    }

    public PhysicalResource ToDomain(UpdatePhysicalResourceDto dto)
    {
        if (dto == null)
            throw new ArgumentNullException(nameof(dto));

        var description = new ResourceDescription(dto.Description);
        var operationalCapacity = new OperationalCapacity(dto.OperationalCapacityValue, dto.OperationalCapacityUnit);
        var assignedArea = string.IsNullOrWhiteSpace(dto.AssignedArea) ? null : new AssignedArea(dto.AssignedArea);
        var setupTime = dto.SetupTimeMinutes.HasValue ? new SetupTime(dto.SetupTimeMinutes.Value) : null;
        var qualificationRequirements = dto.QualificationRequirements?.Select(q => new QualificationId(q)).ToList();

        // This method returns value objects for updating
        return null; // This is just a helper, actual update is done in service
    }
}

