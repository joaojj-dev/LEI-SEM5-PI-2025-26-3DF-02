namespace Domain.Model.Staff;

public class StaffId
{
    public long Value { get; private set; }

    public StaffId(long value)
    {
        if (value <= 0)
            throw new ArgumentException("StaffId must be greater than zero.");
        
        Value = value;
    }

    protected StaffId() { }

    public override bool Equals(object? obj) => obj is StaffId other && Value == other.Value;
    public override int GetHashCode() => Value.GetHashCode();
    public override string ToString() => Value.ToString();
}
