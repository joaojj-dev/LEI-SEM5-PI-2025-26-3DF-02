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

    // Registers a new dock in the system using vessel type IDs
    // Implements business rule: "Officer must specify the vessel types allowed to berth there"
    public async Task<Dock> RegisterDockAsync(string name, string location,
        double length, double depth, double maxDraft, List<int> allowedVesselTypeIds)
    {
        var vesselTypes = new List<Domain.Model.VesselType.VesselType>();
        foreach (var id in allowedVesselTypeIds)
        {
            var vesselType = await _vesselTypeRepository.GetVesselTypeById(id);
            if (vesselType != null)
                vesselTypes.Add(vesselType);
        }
        var dock = _dockFactory.NewDock(name, location, length, depth, maxDraft, vesselTypes);
        await _dockRepository.Add(dock);
        return dock;
    }

    // Updates an existing dock with new data
    // Implements existence validation and automatically updates timestamp
    public async Task<Dock> UpdateDockAsync(int id, string name, string location,
        double length, double depth, double maxDraft, List<int> allowedVesselTypeIds)
    {
        var vesselTypes = new List<Domain.Model.VesselType.VesselType>();
        foreach (var vesselTypeId in allowedVesselTypeIds)
        {
            var vesselType = await _vesselTypeRepository.GetVesselTypeById(vesselTypeId);
            if (vesselType != null)
                vesselTypes.Add(vesselType);
        }
        var dock = await _dockRepository.GetById(new DockId(id));
        if (dock == null)
            throw new ArgumentException("Dock not found");
        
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
        int? vesselTypeId = null, string? location = null)
    {
        var allDocks = await _dockRepository.GetAll();
        Domain.Model.VesselType.VesselType? vesselType = null;
        if (vesselTypeId.HasValue)
        {
            vesselType = await _vesselTypeRepository.GetVesselTypeById(vesselTypeId.Value);
        }
        return allDocks.Where(dock =>
            (string.IsNullOrEmpty(name) || dock.Name.Name.Contains(name, StringComparison.OrdinalIgnoreCase)) &&
            (vesselType == null || dock.AllowedVesselTypes.AllowedTypes.Contains(vesselType)) &&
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
