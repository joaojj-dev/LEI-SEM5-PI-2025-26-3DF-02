namespace Domain.Model.PhysicalResource;

public class ResourceDescription
{
    public string Value { get; private set; }

    public ResourceDescription(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Resource description cannot be null or empty.", nameof(value));

        if (value.Trim().Length > 500)
            throw new ArgumentException("Resource description cannot exceed 500 characters.", nameof(value));

        Value = value.Trim();
    }

    protected ResourceDescription() { }

    public override bool Equals(object? obj)
    {
        return obj is ResourceDescription other && Value == other.Value;
    }

    public override int GetHashCode() => Value.GetHashCode();

    public override string ToString() => Value;
}

