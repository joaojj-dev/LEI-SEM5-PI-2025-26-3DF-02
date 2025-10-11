namespace Domain.Model.Dock;

public class DockId
{
    public int Value { get; private set; }

    // Constructor for creating new dock (auto-generated ID)
    public DockId()
    {
        // Will be set by the database auto-increment
        Value = 0;
    }

    // Constructor with specific ID value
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

    public static implicit operator int(DockId dockId) => dockId.Value;
    public static explicit operator DockId(int value) => new DockId(value);
}