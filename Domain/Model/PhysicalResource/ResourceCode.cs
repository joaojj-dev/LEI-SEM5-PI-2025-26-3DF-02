namespace Domain.Model.PhysicalResource;

public class ResourceCode
{
    public string Value { get; private set; }

    public ResourceCode(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Resource code cannot be null or empty.", nameof(value));
        
        if (!System.Text.RegularExpressions.Regex.IsMatch(value, @"^[A-Za-z0-9\-_]+$"))
            throw new ArgumentException("Resource code must be alphanumeric (letters, numbers, hyphens, and underscores only).", nameof(value));

        Value = value.Trim();
    }

    protected ResourceCode() { }

    public override bool Equals(object? obj)
    {
        return obj is ResourceCode other && Value == other.Value;
    }

    public override int GetHashCode() => Value.GetHashCode();

    public override string ToString() => Value;
}

