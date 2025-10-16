namespace Domain.Model.VesselVisitNotification;

// Represents the type of container (dry, refrigerated, open top, etc.)
public class ContainerType
{
    // Stores the container type value
    public string Value { get; private set; }

    // Common container type constants
    public static readonly ContainerType Dry = new ContainerType("DRY");
    public static readonly ContainerType Refrigerated = new ContainerType("REFRIGERATED");
    public static readonly ContainerType OpenTop = new ContainerType("OPEN_TOP");
    public static readonly ContainerType FlatRack = new ContainerType("FLAT_RACK");
    public static readonly ContainerType Tank = new ContainerType("TANK");

    // Constructor validates and initializes the container type
    public ContainerType(string value)
    {
        // Reject null or empty values
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Container type cannot be empty", nameof(value));

        // Store as uppercase for consistency
        Value = value.ToUpperInvariant().Trim();
    }

    // Returns the container type as string
    public override string ToString() => Value;

    // Compares two ContainerType instances for equality
    public override bool Equals(object? obj) =>
        obj is ContainerType other && Value == other.Value;

    // Returns hash code based on value
    public override int GetHashCode() => Value.GetHashCode();
}

