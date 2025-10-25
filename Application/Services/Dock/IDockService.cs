using Domain.Model.Dock;
using Domain.Model.VesselType;

namespace Application.Services;

// Interface that defines the contract for Dock management service
// Implements the business operations needed for the User Story:
// "As a Port Authority Officer, I want to register and update docks"
public interface IDockService
{
    // Registers a new dock in the port system
    // param name: Name or identifying number of the dock
    // param location: Specific location within the port
    // param length: Physical length of the dock in meters
    // param depth: Depth of the dock in meters
    // param maxDraft: Maximum draft allowed in meters
    // param allowedVesselTypeIds: IDs of allowed vessel types
    // returns: Created Dock entity with assigned ID
    Task<Dock> RegisterDockAsync(string name, string location, double length, double depth, double maxDraft, List<string> allowedVesselTypeNames);

    // Updates an existing dock in the system
    // param id: ID of the dock to be updated
    // param name: New name or number of the dock
    // param location: New location of the dock
    // param length: New length of the dock
    // param depth: New depth of the dock
    // param maxDraft: New maximum draft
    // param allowedVesselTypeIds: New IDs of allowed vessel types
    // returns: Updated Dock entity
    Task<Dock> UpdateDockAsync(int id, string name, string location, double length, double depth, double maxDraft, List<string> allowedVesselTypeNames);

    // Gets all registered docks in the system
    // returns: List of all docks
    Task<IEnumerable<Dock>> GetAllDocksAsync();

    // Gets a specific dock by its ID
    // param id: ID of the dock to be retrieved
    // returns: Dock entity or null if not found
    Task<Dock?> GetDockByIdAsync(int id);

    // Removes a dock from the system
    // param id: ID of the dock to be removed
    // returns: True if successfully removed, false if not found
    Task<bool> DeleteDockAsync(int id);

    // Searches and filters docks by specific criteria
    // Implements the requirement: "Docks must be searchable and filterable by name, vessel type, and location"
    // param name: Optional name filter
    // param vesselTypeId: Optional vessel type ID filter
    // param location: Optional location filter
    // returns: Filtered list of docks
    Task<IEnumerable<Dock>> SearchDocksAsync(string? name = null, string? vesselTypeName = null, string? location = null);
}
