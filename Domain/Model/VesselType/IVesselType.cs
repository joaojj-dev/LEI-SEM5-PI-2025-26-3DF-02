namespace Domain.Model.VesselType;

public interface IVesselType
{
    VesselTypeId Id { get; }
    VesselTypeName Name { get; }
    VesselTypeDescription Description { get; }
    Capacity Capacity { get; }
    MaxRows MaxNumberOfRows { get; }
    MaxBays MaxNumberOfBays { get; }
    MaxTiers MaxNumberOfTiers { get; }
    Size Size { get; }
    MinDockLength MinDockLength { get; }
    MaxSTSNumber MaxSTSNumber { get; }
    VolumeOfContainers VolumeOfContainers { get; }
    MaxTEUCapacity MaxTEUCapacity { get; }
    
    void Update(
        VesselTypeName name,
        VesselTypeDescription description,
        Capacity capacity,
        MaxRows maxNumberOfRows,
        MaxBays maxNumberOfBays,
        MaxTiers maxNumberOfTiers,
        Size size,
        MinDockLength minDockLength,
        MaxSTSNumber maxSTSNumber,
        VolumeOfContainers volumeOfContainers,
        MaxTEUCapacity maxTEUCapacity);
}