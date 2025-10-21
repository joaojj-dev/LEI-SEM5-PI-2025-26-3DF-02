namespace Domain.Model.PhysicalResource;

public class PhysicalResourceId
{
    public long Value { get; private set; }

    public PhysicalResourceId(long value)
    {
        if (value <= 0)
            throw new ArgumentException("PhysicalResource ID must be positive.", nameof(value));
        Value = value;
    }

    protected PhysicalResourceId() { }

    public override bool Equals(object? obj)
    {
        return obj is PhysicalResourceId other && Value == other.Value;
    }

    public override int GetHashCode() => Value.GetHashCode();

    public override string ToString() => Value.ToString();
}

