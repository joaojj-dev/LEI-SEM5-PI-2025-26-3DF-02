namespace Domain.Model.Organization;

// Value object representing the legal name of an organization
public class LegalName
{
    public string Value { get; private set; }

    public LegalName(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Legal name cannot be empty.", nameof(value));
        if (value.Length > 200)
            throw new ArgumentException("Legal name is too long. Maximum 200 characters.", nameof(value));
        
        Value = value;
    }

    public override string ToString() => Value;

    public override bool Equals(object? obj)
    {
        return obj is LegalName other && Value == other.Value;
    }

    public override int GetHashCode() => Value.GetHashCode();

    public static implicit operator string(LegalName legalName) => legalName.Value;
}

