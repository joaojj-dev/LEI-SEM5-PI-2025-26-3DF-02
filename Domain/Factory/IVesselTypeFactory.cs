namespace Domain.Factory;

using Domain.Model.VesselType;

public interface IVesselTypeFactory
{
    VesselType NewVesselType(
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
        int maxTEUCapacity);
}