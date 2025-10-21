namespace DataModel.Mapper;

using System.Text.Json;
using DataModel.Model;
using Domain.Model.PhysicalResource;
using Domain.Model.Qualification;

public class PhysicalResourceMapper
{
    public PhysicalResource ToDomain(PhysicalResourceDataModel dataModel)
    {
        if (dataModel == null)
            throw new ArgumentNullException(nameof(dataModel));

        var id = new PhysicalResourceId(dataModel.Id);
        var code = new ResourceCode(dataModel.Code);
        var description = new ResourceDescription(dataModel.Description);
        var kind = Enum.Parse<ResourceKind>(dataModel.Kind);
        var operationalCapacity = new OperationalCapacity(dataModel.OperationalCapacityValue, dataModel.OperationalCapacityUnit);
        var assignedArea = string.IsNullOrWhiteSpace(dataModel.AssignedArea) ? null : new AssignedArea(dataModel.AssignedArea);
        var status = Enum.Parse<ResourceStatus>(dataModel.Status);
        var setupTime = dataModel.SetupTimeMinutes.HasValue ? new SetupTime(dataModel.SetupTimeMinutes.Value) : null;

        List<QualificationId> qualificationRequirements = new List<QualificationId>();
        if (!string.IsNullOrWhiteSpace(dataModel.QualificationRequirementsJson))
        {
            var qualificationIds = JsonSerializer.Deserialize<List<int>>(dataModel.QualificationRequirementsJson);
            qualificationRequirements = qualificationIds?.Select(q => new QualificationId(q)).ToList() ?? new List<QualificationId>();
        }

        return new PhysicalResource(id, code, description, kind, operationalCapacity, assignedArea, status, setupTime, qualificationRequirements);
    }

    public PhysicalResourceDataModel ToDataModel(PhysicalResource resource)
    {
        if (resource == null)
            throw new ArgumentNullException(nameof(resource));

        var qualificationRequirementsJson = resource.QualificationRequirements.Any()
            ? JsonSerializer.Serialize(resource.QualificationRequirements.Select(q => q.Value).ToList())
            : null;

        return new PhysicalResourceDataModel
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
            QualificationRequirementsJson = qualificationRequirementsJson
        };
    }
}

