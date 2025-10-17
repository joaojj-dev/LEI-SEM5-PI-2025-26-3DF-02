namespace Domain.Model.Representative;

public class RepresentativeId
{
    public long Value { get; private set; }

    public RepresentativeId() {
        Value = 0;
    }

    public RepresentativeId(long id) {
        if (id <= 0)
            throw new ArgumentException("RepresentativeId must be a positive integer.", nameof(id));
        Value = id;
    }

    public override string ToString() => Value.ToString();

    public override bool Equals(object? obj) {
        return obj is RepresentativeId other && Value == other.Value;
    }

    public override int GetHashCode() => Value.GetHashCode();

    public static implicit operator long(RepresentativeId representativeId) => representativeId.Value;
    public static explicit operator RepresentativeId(long value) => new RepresentativeId(value);
}
