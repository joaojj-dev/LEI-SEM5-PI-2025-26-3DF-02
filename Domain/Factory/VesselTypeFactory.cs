namespace Domain.Factory;

using Domain.Model.VesselType;

public class VesselTypeFactory : IVesselTypeFactory
{
    public VesselType NewVesselType(
        string name,
        string description,
        int capacity,
        int maxNumberOfRows,
        int maxNumberOfBays,
        int maxNumberOfTiers,
        double size,
        double minDockLength,
        int maxSTSNumber,
        double volumeOfContainers,
        int maxTEUCapacity)
    {
        return new VesselType(
            VesselTypeName.Create(name),
            VesselTypeDescription.Create(description),
            Capacity.Create(capacity),
            MaxRows.Create(maxNumberOfRows),
            MaxBays.Create(maxNumberOfBays),
            MaxTiers.Create(maxNumberOfTiers),
            Size.Create(size),
            MinDockLength.Create(minDockLength),
            MaxSTSNumber.Create(maxSTSNumber),
            VolumeOfContainers.Create(volumeOfContainers),
            MaxTEUCapacity.Create(maxTEUCapacity));
    }
}