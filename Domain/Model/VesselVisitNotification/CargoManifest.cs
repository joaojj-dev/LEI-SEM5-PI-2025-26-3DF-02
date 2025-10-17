namespace Domain.Model.VesselVisitNotification;

// Represents the cargo manifest containing containers to load/unload
public class CargoManifest
{
    // List of containers to unload from the vessel
    public IReadOnlyList<Container> ContainersToUnload { get; private set; }
    
    // List of containers to load onto the vessel
    public IReadOnlyList<Container> ContainersToLoad { get; private set; }

    // Constructor validates and initializes the cargo manifest
    public CargoManifest(IEnumerable<Container> containersToUnload, IEnumerable<Container> containersToLoad)
    {
        // Convert to lists for validation
        var unloadList = containersToUnload?.ToList() ?? new List<Container>();
        var loadList = containersToLoad?.ToList() ?? new List<Container>();

        // At least one operation (load or unload) must be specified
        if (unloadList.Count == 0 && loadList.Count == 0)
            throw new ArgumentException("Cargo manifest must contain at least one container to load or unload");

        // Check for duplicate container IDs in unload list
        var unloadIds = unloadList.Select(c => c.ContainerId.Value).ToList();
        if (unloadIds.Count != unloadIds.Distinct().Count())
            throw new ArgumentException("Duplicate container IDs found in unload list");

        // Check for duplicate container IDs in load list
        var loadIds = loadList.Select(c => c.ContainerId.Value).ToList();
        if (loadIds.Count != loadIds.Distinct().Count())
            throw new ArgumentException("Duplicate container IDs found in load list");

        // Check if same container appears in both lists
        var commonIds = unloadIds.Intersect(loadIds).ToList();
        if (commonIds.Any())
            throw new ArgumentException($"Container(s) cannot be both loaded and unloaded: {string.Join(", ", commonIds)}");

        ContainersToUnload = unloadList.AsReadOnly();
        ContainersToLoad = loadList.AsReadOnly();
    }

    // Returns total number of containers in manifest
    public int TotalContainers => ContainersToUnload.Count + ContainersToLoad.Count;

    // Returns string representation of the cargo manifest
    public override string ToString() => 
        $"Cargo Manifest: {ContainersToUnload.Count} to unload, {ContainersToLoad.Count} to load";
}

