namespace Domain.Model.Representative;

// Value object representing the unique identifier of the representative
public class RepresentativeId
{
    // Numeric value of the identifier
    public long Value { get; private set; }

    // Constructor for creating new representative (ID assigned by database)
    public RepresentativeId()
    {
        // Will be set by database (e.g.: auto-increment)
        Value = 0;
    }

    // Constructor that receives a specific ID
    public RepresentativeId(long id)
    {
        if (id <= 0)
            throw new ArgumentException("RepresentativeId must be a positive integer.", nameof(id));
        Value = id;
    }

    public override string ToString() => Value.ToString();

    public override bool Equals(object? obj)
    {
        return obj is RepresentativeId other && Value == other.Value;
    }

    public override int GetHashCode() => Value.GetHashCode();

    // Convenience conversions between RepresentativeId and long
    public static implicit operator long(RepresentativeId representativeId) => representativeId.Value;
    public static explicit operator RepresentativeId(long value) => new RepresentativeId(value);
}
