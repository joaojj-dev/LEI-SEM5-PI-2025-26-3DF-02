namespace Domain.Model.VesselType;

public class MaxBays
{
    public long Id;
    
    private int _value;
    public int Value
    {
        get { return _value; }
    }

    public MaxBays(int value)
    {
        if (value <= 0)
            throw new ArgumentException("Max bays must be positive", nameof(value));
        _value = value;
    }

    public bool UpdateValue(int value)
    {
        if (value <= 0)
            throw new ArgumentException("Max bays must be positive", nameof(value));
        
        _value = value;
        return true;
    }

    public static implicit operator int(MaxBays maxBays) => maxBays.Value;
    public static implicit operator MaxBays(int value) => new(value);
    
    public static MaxBays Create(int value)
    {
        return new MaxBays(value);
    }
}