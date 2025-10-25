using System.Linq;
using System.Collections.Generic;
using Domain.Model.VesselType;
using Domain.Model.Dock;
using Domain.IRepository;
using Domain.Factory;

namespace Application.Services;

// Implementation of Dock management service
// Contains business logic for registering, updating and searching docks
// Follows Clean Architecture principles separating business rules from infrastructure
public class DockService : IDockService
{
    // Injected dependencies for data access and entity creation
    private readonly IDockRepository _dockRepository;
    private readonly IVesselTypeRepository _vesselTypeRepository;
    private readonly IDockFactory _dockFactory;

    // Constructor that receives repositories and factory through dependency injection
    // Enables testability and decoupling from data layer
    // param dockRepository: Repository for dock operations
    // param vesselTypeRepository: Repository to validate vessel types
    // param dockFactory: Factory for consistent Dock entity creation
    public DockService(IDockRepository dockRepository, IVesselTypeRepository vesselTypeRepository, IDockFactory dockFactory)
    {
        _dockRepository = dockRepository;
        _vesselTypeRepository = vesselTypeRepository;
        _dockFactory = dockFactory;
    }

    // Registers a new dock in the system using vessel type names
    // Implements business rule: "Officer must specify the vessel types allowed to berth there"
    public async Task<Dock> RegisterDockAsync(string name, string location,
        double length, double depth, double maxDraft, List<string> allowedVesselTypeNames)
    {
        // Validation: must specify at least one vessel type
        if (allowedVesselTypeNames == null || allowedVesselTypeNames.Count == 0)
            throw new ArgumentException("At least one vessel type name must be specified");

        var vesselTypes = new List<Domain.Model.VesselType.VesselType>();
        var foundNames = new List<string>();
        foreach (var vesselTypeName in allowedVesselTypeNames)
        {
            var vesselType = await _vesselTypeRepository.GetVesselTypeByName(vesselTypeName);
            if (vesselType != null)
            {
                vesselTypes.Add(vesselType);
                foundNames.Add(vesselTypeName);
            }
        }

        // If some provided names were not found, fail (do not silently ignore)
        var missing = allowedVesselTypeNames.Except(foundNames).ToList();
        if (missing.Any())
            throw new ArgumentException($"The following vessel type names do not exist: {string.Join(',', missing)}");

        var dock = _dockFactory.NewDock(name, location, length, depth, maxDraft, vesselTypes);
        await _dockRepository.Add(dock);
        
        // Small delay to ensure database commit is complete
        await Task.Delay(10);
        
        // Retrieve the dock we just created by matching name and location
        var allDocks = await _dockRepository.GetAll();
        var createdDock = allDocks
            .Where(d => d.Name.Name == name && d.Location.Location == location)
            .OrderByDescending(d => d.Id.Value)
            .FirstOrDefault();
        
        return createdDock ?? dock;
    }

    // Updates an existing dock with new data
    // Implements existence validation and automatically updates timestamp
    public async Task<Dock> UpdateDockAsync(int id, string name, string location,
        double length, double depth, double maxDraft, List<string> allowedVesselTypeNames)
    {
        // Validation: must specify at least one vessel type
        if (allowedVesselTypeNames == null || allowedVesselTypeNames.Count == 0)
            throw new ArgumentException("At least one vessel type name must be specified");

        var vesselTypes = new List<Domain.Model.VesselType.VesselType>();
        var foundNames = new List<string>();
        foreach (var vesselTypeName in allowedVesselTypeNames)
        {
            var vesselType = await _vesselTypeRepository.GetVesselTypeByName(vesselTypeName);
            if (vesselType != null)
            {
                vesselTypes.Add(vesselType);
                foundNames.Add(vesselTypeName);
            }
        }

        var missing = allowedVesselTypeNames.Except(foundNames).ToList();
        if (missing.Any())
            throw new ArgumentException($"The following vessel type names do not exist: {string.Join(',', missing)}");

        var dock = await _dockRepository.GetById(new DockId(id));
        if (dock == null)
            throw new KeyNotFoundException("Dock not found");
        
        // Use the Update method from Dock class which automatically updates the UpdatedTime
        dock.Update(
            new DockName(name),
            new DockLocation(location),
            new DockLength(length),
            new DockDepth(depth),
            new DockMaxDraft(maxDraft),
            new AllowedVesselTypes(vesselTypes)
        );
        
        await _dockRepository.Update(dock);
        return dock;
    }

    // Implements dock search and filtering according to specified criteria
    // Meets requirement: "searchable and filterable by name, vessel type, and location"
    public async Task<IEnumerable<Dock>> SearchDocksAsync(string? name = null,
        string? vesselTypeName = null, string? location = null)
    {
        var allDocks = await _dockRepository.GetAll();
        return allDocks.Where(dock =>
            (string.IsNullOrEmpty(name) || dock.Name.Name.Contains(name, StringComparison.OrdinalIgnoreCase)) &&
            (string.IsNullOrEmpty(vesselTypeName) || dock.AllowedVesselTypes.AllowedTypes.Any(vt => vt.Name.Value.Contains(vesselTypeName, StringComparison.OrdinalIgnoreCase))) &&
            (string.IsNullOrEmpty(location) || dock.Location.Location.Contains(location, StringComparison.OrdinalIgnoreCase))
        );
    }

    // Gets all registered docks in the system
    // Used to list total port capacity
    public async Task<IEnumerable<Dock>> GetAllDocksAsync()
    {
        return await _dockRepository.GetAll();
    }

    // Gets a specific dock by its ID
    // Returns null if dock is not found
    public async Task<Dock?> GetDockByIdAsync(int id)
    {
        return await _dockRepository.GetById(new DockId(id));
    }

    // Removes a dock from the system
    // Returns true if successfully removed, false if not found
    public async Task<bool> DeleteDockAsync(int id)
    {
        var dock = await _dockRepository.GetById(new DockId(id));
        if (dock == null)
            return false;

        await _dockRepository.Delete(dock);
        return true;
    }
}
