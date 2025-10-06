namespace Domain.Model.VesselType;

public class MaxTEUCapacity
{
    public long Id;
    
    private int _value;
    public int Value
    {
        get { return _value; }
    }

    public MaxTEUCapacity(int value)
    {
        if (value < 0)
            throw new ArgumentException("Max TEU capacity must be non-negative", nameof(value));
        _value = value;
    }

    public bool UpdateValue(int value)
    {
        if (value < 0)
            throw new ArgumentException("Max TEU capacity must be non-negative", nameof(value));
        
        _value = value;
        return true;
    }

    public static implicit operator int(MaxTEUCapacity maxTEUCapacity) => maxTEUCapacity.Value;
    public static implicit operator MaxTEUCapacity(int value) => new(value);
    
    public static MaxTEUCapacity Create(int value)
    {
        return new MaxTEUCapacity(value);
    }
}