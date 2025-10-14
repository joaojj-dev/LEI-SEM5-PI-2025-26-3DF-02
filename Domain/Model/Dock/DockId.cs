namespace Domain.Model.Dock;

// Value object representing the unique identifier of the dock
public class DockId
{
    // Numeric value of the identifier
    public int Value { get; private set; }

    // Constructor for creating new dock (ID assigned by database)
    public DockId()
    {
        // Will be set by database (e.g.: auto-increment)
        Value = 0;
    }

    // Constructor that receives a specific ID
    public DockId(int id)
    {
        if (id <= 0)
            throw new ArgumentException("DockId must be a positive integer.", nameof(id));
        Value = id;
    }

    public override string ToString() => Value.ToString();

    public override bool Equals(object? obj)
    {
        return obj is DockId other && Value == other.Value;
    }

    public override int GetHashCode() => Value.GetHashCode();

    // Convenience conversions between DockId and int
    public static implicit operator int(DockId dockId) => dockId.Value;
    public static explicit operator DockId(int value) => new DockId(value);
}