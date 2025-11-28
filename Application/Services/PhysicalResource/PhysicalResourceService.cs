namespace Application.Services.PhysicalResource;

using System.Linq;
using Application.DTO.PhysicalResource;
using Application.Mappers;
using Domain.Factory;
using Domain.IRepository;
using Domain.Model.PhysicalResource;
using Domain.Model.Qualification;

public class PhysicalResourceService : IPhysicalResourceService
{
    private readonly IPhysicalResourceRepository _repository;
    private readonly IPhysicalResourceFactory _factory;
    private readonly PhysicalResourceMapper _mapper;
    private readonly IQualificationRepository _qualificationRepository;

    public PhysicalResourceService(
        IPhysicalResourceRepository repository,
        IPhysicalResourceFactory factory,
        PhysicalResourceMapper mapper,
        IQualificationRepository qualificationRepository)
    {
        _repository = repository ?? throw new ArgumentNullException(nameof(repository));
        _factory = factory ?? throw new ArgumentNullException(nameof(factory));
        _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
        _qualificationRepository = qualificationRepository ?? throw new ArgumentNullException(nameof(qualificationRepository));
    }

    public async Task<PhysicalResourceDto> RegisterPhysicalResource(CreatePhysicalResourceDto dto)
    {
        if (dto == null)
            throw new ArgumentNullException(nameof(dto));

        // Check if resource with same code already exists
        var existingResource = _repository.GetByCode(new ResourceCode(dto.Code));
        if (existingResource != null)
            throw new InvalidOperationException($"A resource with code '{dto.Code}' already exists.");

        if (dto.QualificationRequirements != null && dto.QualificationRequirements.Any())
        {
            var allQualifications = await _qualificationRepository.GetAll();
            var allQualificationIds = allQualifications.Select(q => q.Id.Value).ToList();
            var invalidQualifications = dto.QualificationRequirements.Where(qId => !allQualificationIds.Contains(qId)).ToList();
            
            if (invalidQualifications.Any())
            {
                throw new ArgumentException($"The following qualification IDs do not exist: {string.Join(", ", invalidQualifications)}");
            }
        }

        var code = new ResourceCode(dto.Code);
        var description = new ResourceDescription(dto.Description);
        var kind = Enum.Parse<ResourceKind>(dto.Kind);
        var operationalCapacity = new OperationalCapacity(dto.OperationalCapacityValue, dto.OperationalCapacityUnit);
        var assignedArea = string.IsNullOrWhiteSpace(dto.AssignedArea) ? null : new AssignedArea(dto.AssignedArea);
        var status = string.IsNullOrWhiteSpace(dto.Status) ? (ResourceStatus?)null : Enum.Parse<ResourceStatus>(dto.Status);
        var setupTime = dto.SetupTimeMinutes.HasValue ? new SetupTime(dto.SetupTimeMinutes.Value) : null;
        var qualificationRequirements = dto.QualificationRequirements?.Select(q => new QualificationId(q)).ToList();

        // Create resource using factory
        var resource = _factory.NewPhysicalResource(
            null,
            code,
            description,
            kind,
            operationalCapacity,
            assignedArea,
            status,
            setupTime,
            qualificationRequirements);

        // Persist
        var addedResource = _repository.Add(resource);

        return _mapper.ToDto(addedResource);
    }

    public async Task<PhysicalResourceDto> UpdatePhysicalResource(string code, UpdatePhysicalResourceDto dto)
    {
        if (string.IsNullOrWhiteSpace(code))
            throw new ArgumentException("Code cannot be null or empty.", nameof(code));
        
        if (dto == null)
            throw new ArgumentNullException(nameof(dto));

        var resource = _repository.GetByCode(new ResourceCode(code));
        if (resource == null)
            throw new InvalidOperationException($"Resource with code '{code}' not found.");

        if (dto.QualificationRequirements != null && dto.QualificationRequirements.Any())
        {
            var allQualifications = await _qualificationRepository.GetAll();
            var allQualificationIds = allQualifications.Select(q => q.Id.Value).ToList();
            var invalidQualifications = dto.QualificationRequirements.Where(qId => !allQualificationIds.Contains(qId)).ToList();
            
            if (invalidQualifications.Any())
            {
                throw new ArgumentException($"The following qualification IDs do not exist: {string.Join(", ", invalidQualifications)}");
            }
        }

        var description = new ResourceDescription(dto.Description);
        var operationalCapacity = new OperationalCapacity(dto.OperationalCapacityValue, dto.OperationalCapacityUnit);
        var assignedArea = string.IsNullOrWhiteSpace(dto.AssignedArea) ? null : new AssignedArea(dto.AssignedArea);
        var setupTime = dto.SetupTimeMinutes.HasValue ? new SetupTime(dto.SetupTimeMinutes.Value) : null;
        var qualificationRequirements = dto.QualificationRequirements?.Select(q => new QualificationId(q)).ToList();

        resource.UpdateDetails(description, operationalCapacity, assignedArea, setupTime, qualificationRequirements);

        var updatedResource = _repository.Update(resource);

        return _mapper.ToDto(updatedResource);
    }

    public PhysicalResourceDto DeactivatePhysicalResource(string code)
    {
        if (string.IsNullOrWhiteSpace(code))
            throw new ArgumentException("Code cannot be null or empty.", nameof(code));

        var resource = _repository.GetByCode(new ResourceCode(code));
        if (resource == null)
            throw new InvalidOperationException($"Resource with code '{code}' not found.");

        resource.Deactivate();
        var updatedResource = _repository.Update(resource);

        return _mapper.ToDto(updatedResource);
    }

    public PhysicalResourceDto ReactivatePhysicalResource(string code)
    {
        if (string.IsNullOrWhiteSpace(code))
            throw new ArgumentException("Code cannot be null or empty.", nameof(code));

        var resource = _repository.GetByCode(new ResourceCode(code));
        if (resource == null)
            throw new InvalidOperationException($"Resource with code '{code}' not found.");

        resource.Reactivate();
        var updatedResource = _repository.Update(resource);

        return _mapper.ToDto(updatedResource);
    }

    public PhysicalResourceDto SetUnderMaintenance(string code)
    {
        if (string.IsNullOrWhiteSpace(code))
            throw new ArgumentException("Code cannot be null or empty.", nameof(code));

        var resource = _repository.GetByCode(new ResourceCode(code));
        if (resource == null)
            throw new InvalidOperationException($"Resource with code '{code}' not found.");

        resource.SetUnderMaintenance();
        var updatedResource = _repository.Update(resource);

        return _mapper.ToDto(updatedResource);
    }

    public PhysicalResourceDto GetByCode(string code)
    {
        if (string.IsNullOrWhiteSpace(code))
            throw new ArgumentException("Code cannot be null or empty.", nameof(code));

        var resource = _repository.GetByCode(new ResourceCode(code));
        if (resource == null)
            throw new InvalidOperationException($"Resource with code '{code}' not found.");

        return _mapper.ToDto(resource);
    }

    public PhysicalResourceDto? GetById(long id)
    {
        var resource = _repository.GetById(new PhysicalResourceId(id));
        return resource == null ? null : _mapper.ToDto(resource);
    }

    public IEnumerable<PhysicalResourceDto> Search(string? code, string? description, string? kind, string? status)
    {
        ResourceKind? resourceKind = null;
        if (!string.IsNullOrWhiteSpace(kind))
        {
            resourceKind = Enum.Parse<ResourceKind>(kind);
        }

        ResourceStatus? resourceStatus = null;
        if (!string.IsNullOrWhiteSpace(status))
        {
            resourceStatus = Enum.Parse<ResourceStatus>(status);
        }

        var resources = _repository.SearchResources(code, description, resourceKind, resourceStatus);
        return resources.Select(r => _mapper.ToDto(r));
    }

    public IEnumerable<PhysicalResourceDto> GetAll()
    {
        var resources = _repository.GetAll();
        return resources.Select(r => _mapper.ToDto(r));
    }

    public Task<bool> Delete(long id, List<string> errors)
    {
        var existing = _repository.GetById(new PhysicalResourceId(id));
        if (existing == null)
        {
            errors.Add("Physical resource not found");
            return Task.FromResult(false);
        }

        var deleted = _repository.Delete(new PhysicalResourceId(id));
        if (!deleted)
        {
            errors.Add("Failed to delete physical resource");
        }
        return Task.FromResult(deleted);
    }
}

