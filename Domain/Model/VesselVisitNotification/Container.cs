namespace Domain.Model.VesselVisitNotification;

// Represents a shipping container in the cargo manifest
public class Container
{
    // Unique identifier complying with ISO 6346:2022 standard
    public ContainerId ContainerId { get; private set; }
    
    // Type of container (dry, refrigerated, etc.)
    public ContainerType ContainerType { get; private set; }
    
    // Weight of the container in kilograms
    public ContainerWeight ContainerWeight { get; private set; }
    
    // Position of the container on the vessel (bay, row, tier)
    public ContainerPosition ContainerPosition { get; private set; }

    // Constructor initializes a container with validated value objects
    public Container(ContainerId containerId, ContainerType containerType, ContainerWeight containerWeight,
        ContainerPosition containerPosition)
    {
        // Value objects handle their own validation, so we just assign them
        ContainerId = containerId;
        ContainerType = containerType;
        ContainerWeight = containerWeight;
        ContainerPosition = containerPosition;
    }

    // Returns a string representation of the container
    public override string ToString() =>
        $"Container {ContainerId.Value} ({ContainerType.Value}) at position {ContainerPosition} - {ContainerWeight}";
}