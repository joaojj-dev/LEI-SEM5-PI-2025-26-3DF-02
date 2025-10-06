namespace Domain.Model.VesselType;

public class VesselType : IVesselType
{
    public VesselTypeId Id { get; private set; }
    public VesselTypeName Name { get; private set; }
    public VesselTypeDescription Description { get; private set; }
    public Capacity Capacity { get; private set; }
    public MaxRows MaxNumberOfRows { get; private set; }
    public MaxBays MaxNumberOfBays { get; private set; }
    public MaxTiers MaxNumberOfTiers { get; private set; }
    public Size Size { get; private set; }
    public MinDockLength MinDockLength { get; private set; }
    public MaxSTSNumber MaxSTSNumber { get; private set; }
    public VolumeOfContainers VolumeOfContainers { get; private set; }
    public MaxTEUCapacity MaxTEUCapacity { get; private set; }

    // Parameterless constructor for Entity Framework
    public VesselType() { }

    public VesselType(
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
        MaxTEUCapacity maxTEUCapacity)
    {
        Update(name, description, capacity, maxNumberOfRows, maxNumberOfBays, maxNumberOfTiers,
               size, minDockLength, maxSTSNumber, volumeOfContainers, maxTEUCapacity);
    }

    public void Update(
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
        MaxTEUCapacity maxTEUCapacity)
    {
        Name = name ?? throw new ArgumentNullException(nameof(name));
        Description = description ?? throw new ArgumentNullException(nameof(description));
        Capacity = capacity ?? throw new ArgumentNullException(nameof(capacity));
        MaxNumberOfRows = maxNumberOfRows ?? throw new ArgumentNullException(nameof(maxNumberOfRows));
        MaxNumberOfBays = maxNumberOfBays ?? throw new ArgumentNullException(nameof(maxNumberOfBays));
        MaxNumberOfTiers = maxNumberOfTiers ?? throw new ArgumentNullException(nameof(maxNumberOfTiers));
        Size = size ?? throw new ArgumentNullException(nameof(size));
        MinDockLength = minDockLength ?? throw new ArgumentNullException(nameof(minDockLength));
        MaxSTSNumber = maxSTSNumber ?? throw new ArgumentNullException(nameof(maxSTSNumber));
        VolumeOfContainers = volumeOfContainers ?? throw new ArgumentNullException(nameof(volumeOfContainers));
        MaxTEUCapacity = maxTEUCapacity ?? throw new ArgumentNullException(nameof(maxTEUCapacity));
    }

    // Method for setting ID from data layer
    public void SetId(VesselTypeId id)
    {
        Id = id ?? throw new ArgumentNullException(nameof(id));
    }
}

