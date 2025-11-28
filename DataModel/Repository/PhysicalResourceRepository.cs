namespace DataModel.Repository;

using DataModel.Model;
using Domain.IRepository;
using Domain.Model.PhysicalResource;
using Microsoft.EntityFrameworkCore;

public class PhysicalResourceRepository : GenericRepository<PhysicalResource>, IPhysicalResourceRepository
{
    private readonly AbsanteeContext _context;
    private readonly DataModel.Mapper.PhysicalResourceMapper _mapper;

    public PhysicalResourceRepository(AbsanteeContext context) : base(context)
    {
        _context = context ?? throw new ArgumentNullException(nameof(context));
        _mapper = new DataModel.Mapper.PhysicalResourceMapper();
    }

    public PhysicalResource? GetById(PhysicalResourceId id)
    {
        var dataModel = _context.PhysicalResources.FirstOrDefault(r => r.Id == id.Value);
        return dataModel == null ? null : _mapper.ToDomain(dataModel);
    }

    public PhysicalResource? GetByCode(ResourceCode code)
    {
        var dataModel = _context.PhysicalResources.FirstOrDefault(r => r.Code == code.Value);
        return dataModel == null ? null : _mapper.ToDomain(dataModel);
    }

    public IEnumerable<PhysicalResource> GetAll()
    {
        return _context.PhysicalResources
            .AsEnumerable()
            .Select(dm => _mapper.ToDomain(dm))
            .ToList();
    }

    public IEnumerable<PhysicalResource> SearchResources(string? code, string? description, ResourceKind? kind, ResourceStatus? status)
    {
        var query = _context.PhysicalResources.AsQueryable();

        if (!string.IsNullOrWhiteSpace(code))
            query = query.Where(r => r.Code.Contains(code));

        if (!string.IsNullOrWhiteSpace(description))
            query = query.Where(r => r.Description.Contains(description));

        if (kind.HasValue)
            query = query.Where(r => r.Kind == kind.Value.ToString());

        if (status.HasValue)
            query = query.Where(r => r.Status == status.Value.ToString());

        return query.AsEnumerable().Select(dm => _mapper.ToDomain(dm)).ToList();
    }

    public PhysicalResource Add(PhysicalResource resource)
    {
        var dataModel = _mapper.ToDataModel(resource);
        _context.PhysicalResources.Add(dataModel);
        _context.SaveChanges();

        // Update the Id of the domain entity
        typeof(PhysicalResource)
            .GetProperty("Id")
            ?.SetValue(resource, new PhysicalResourceId(dataModel.Id));

        return resource;
    }

    public PhysicalResource Update(PhysicalResource resource)
    {
        var existing = _context.PhysicalResources.FirstOrDefault(r => r.Id == resource.Id.Value);
        if (existing == null)
            throw new InvalidOperationException($"PhysicalResource with Id {resource.Id.Value} not found.");

        // Update properties
        existing.Description = resource.Description.Value;
        existing.OperationalCapacityValue = resource.OperationalCapacity.Value;
        existing.OperationalCapacityUnit = resource.OperationalCapacity.Unit;
        existing.AssignedArea = resource.AssignedArea?.Value;
        existing.Status = resource.Status.ToString();
        existing.SetupTimeMinutes = resource.SetupTime?.Minutes;
        
        if (resource.QualificationRequirements.Any())
        {
            existing.QualificationRequirementsJson = System.Text.Json.JsonSerializer.Serialize(
                resource.QualificationRequirements.Select(q => q.Value).ToList());
        }
        else
        {
            existing.QualificationRequirementsJson = null;
        }

        _context.SaveChanges();
        return resource;
    }

    public bool Delete(PhysicalResourceId id)
    {
        var dataModel = _context.PhysicalResources.FirstOrDefault(r => r.Id == id.Value);
        if (dataModel != null)
        {
            _context.PhysicalResources.Remove(dataModel);
            _context.SaveChanges();
            return true;
        }
        return false;
    }
}

