namespace Domain.Model.PhysicalResource;

public class OperationalCapacity
{
    public double Value { get; private set; }
    public string Unit { get; private set; } // e.g., "tons", "TEU", "containers/hour"

    public OperationalCapacity(double value, string unit)
    {
        if (value < 0)
            throw new ArgumentException("Operational capacity cannot be negative.", nameof(value));
        
        if (string.IsNullOrWhiteSpace(unit))
            throw new ArgumentException("Unit cannot be null or empty.", nameof(unit));

        Value = value;
        Unit = unit.Trim();
    }

    protected OperationalCapacity() { }

    public override bool Equals(object? obj)
    {
        return obj is OperationalCapacity other && Value == other.Value && Unit == other.Unit;
    }

    public override int GetHashCode() => HashCode.Combine(Value, Unit);

    public override string ToString() => $"{Value} {Unit}";
}

