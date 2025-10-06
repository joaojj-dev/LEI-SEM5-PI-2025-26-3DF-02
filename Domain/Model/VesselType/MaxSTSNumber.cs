namespace Domain.Model.VesselType;

public class MaxSTSNumber
{
    public long Id;
    
    private int _value;
    public int Value
    {
        get { return _value; }
    }

    public MaxSTSNumber(int value)
    {
        if (value < 0)
            throw new ArgumentException("Max STS number must be non-negative", nameof(value));
        _value = value;
    }

    public bool UpdateValue(int value)
    {
        if (value < 0)
            throw new ArgumentException("Max STS number must be non-negative", nameof(value));
        
        _value = value;
        return true;
    }

    public static implicit operator int(MaxSTSNumber maxSTSNumber) => maxSTSNumber.Value;
    public static implicit operator MaxSTSNumber(int value) => new(value);
    
    public static MaxSTSNumber Create(int value)
    {
        return new MaxSTSNumber(value);
    }
}