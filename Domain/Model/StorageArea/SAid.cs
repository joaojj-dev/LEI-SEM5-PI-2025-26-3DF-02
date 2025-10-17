namespace Domain.Model.StorageArea;

public class SAid
{
    public int Value { get; }

    public SAid(int value)
    {
        if (value <= 0)
            throw new ArgumentException("ID must be positive.", nameof(value));
        Value = value;
    }

    public override bool Equals(object obj) =>
        obj is SAid other && Value == other.Value;

    public override int GetHashCode() => Value.GetHashCode();
    public static implicit operator int(SAid id) => id.Value;
    public static explicit operator SAid(int v) => new SAid(v);
}