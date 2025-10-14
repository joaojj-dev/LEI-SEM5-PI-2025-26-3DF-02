using Domain.Model.Dock;
using Domain.Model.VesselType;

namespace Domain.Factory;

// Interface for Dock entity creation factory
// Defines the contract for consistent dock creation in the system
public interface IDockFactory
{
    // Creates a new Dock entity with the specified parameters
    // param name: Name or number of the dock
    // param location: Location within the port
    // param length: Length in meters
    // param depth: Depth in meters
    // param maxDraft: Maximum draft allowed in meters
    // param allowedVesselTypes: List of allowed vessel types
    // returns: New Dock entity
    Dock NewDock(string name, string location, double length, double depth, double maxDraft, List<VesselType> allowedVesselTypes);
}
