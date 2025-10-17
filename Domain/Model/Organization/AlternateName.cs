namespace Domain.Model.Organization;

// Value object representing the alternate name of an organization
public class AlternateName
{
    public string Value { get; private set; }

    public AlternateName(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Alternate name cannot be empty.", nameof(value));
        if (value.Length > 200)
            throw new ArgumentException("Alternate name is too long. Maximum 200 characters.", nameof(value));
        
        Value = value;
    }

    public override string ToString() => Value;

    public override bool Equals(object? obj)
    {
        return obj is AlternateName other && Value == other.Value;
    }

    public override int GetHashCode() => Value.GetHashCode();

    public static implicit operator string(AlternateName alternateName) => alternateName.Value;
}
