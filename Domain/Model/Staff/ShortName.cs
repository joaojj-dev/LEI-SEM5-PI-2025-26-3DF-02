namespace Domain.Model.Staff;

public class ShortName
{
    public string Value { get; private set; }

    public ShortName(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Short name cannot be empty.");
        if (value.Length > 100)
            throw new ArgumentException("Short name is too long (max 100 characters).");
        
        Value = value;
    }

    protected ShortName() { }

    public override bool Equals(object? obj) => obj is ShortName other && Value == other.Value;
    public override int GetHashCode() => Value.GetHashCode();
    public override string ToString() => Value;
}
