namespace Domain.Model.Dock;

// Value object that encapsulates the list of vessel types allowed at a dock
public class AllowedVesselTypes
{
    // Read-only list of allowed vessel types
    public IReadOnlyList<Domain.Model.VesselType.VesselType> AllowedTypes { get; private set; }

    // Constructor that validates the received collection and ensures external immutability
    public AllowedVesselTypes(IEnumerable<Domain.Model.VesselType.VesselType> vesselTypes)
    {
        if (vesselTypes == null)
        {
            throw new ArgumentNullException(nameof(vesselTypes), "VesselTypes cannot be null.");
        }

        var vesselTypesList = vesselTypes.ToList();

        if (vesselTypesList.Any(vt => vt == null))
        {
            throw new ArgumentException("VesselTypes cannot contain null values.", nameof(vesselTypes));
        }
        
        // Stores as read-only list to prevent external modifications
        AllowedTypes = vesselTypesList.AsReadOnly();
    }
}