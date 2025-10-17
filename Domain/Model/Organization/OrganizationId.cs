namespace Domain.Model.Organization;

// Value object representing the unique identifier of the organization
public class OrganizationId
{
    // Numeric value of the identifier
    public long Value { get; private set; }

    // Constructor for creating new organization (ID assigned by database)
    public OrganizationId()
    {
        // Will be set by database (e.g.: auto-increment)
        Value = 0;
    }

    // Constructor that receives a specific ID
    public OrganizationId(long id)
    {
        if (id <= 0)
            throw new ArgumentException("OrganizationId must be a positive integer.", nameof(id));
        Value = id;
    }

    public override string ToString() => Value.ToString();

    public override bool Equals(object? obj)
    {
        return obj is OrganizationId other && Value == other.Value;
    }

    public override int GetHashCode() => Value.GetHashCode();

    // Convenience conversions between OrganizationId and long
    public static implicit operator long(OrganizationId organizationId) => organizationId.Value;
    public static explicit operator OrganizationId(long value) => new OrganizationId(value);
}

