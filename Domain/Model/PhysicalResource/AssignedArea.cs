namespace Domain.Model.PhysicalResource;

public class AssignedArea
{
    public string Value { get; private set; }

    public AssignedArea(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Assigned area cannot be null or empty.", nameof(value));

        Value = value.Trim();
    }

    protected AssignedArea() { }

    public override bool Equals(object? obj)
    {
        return obj is AssignedArea other && Value == other.Value;
    }

    public override int GetHashCode() => Value.GetHashCode();

    public override string ToString() => Value;
}

