namespace Domain.Model.Dock;

public class AllowedVesselTypes
{
    public IReadOnlyList<Domain.Model.VesselType.VesselType> AllowedTypes { get; private set; }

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
        
        AllowedTypes = vesselTypesList.AsReadOnly();
    }
}