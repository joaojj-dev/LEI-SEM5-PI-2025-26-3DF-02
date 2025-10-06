namespace Domain.Model.VesselType;

public class Capacity
{
    public long Id;
    
    private int _value;
    public int Value
    {
        get { return _value; }
    }

    public Capacity(int value)
    {
        if (value <= 0)
            throw new ArgumentException("Capacity must be positive", nameof(value));
        _value = value;
    }

    public bool UpdateValue(int value)
    {
        if (value <= 0)
            throw new ArgumentException("Capacity must be positive", nameof(value));
        
        _value = value;
        return true;
    }

    public static implicit operator int(Capacity capacity) => capacity.Value;
    public static implicit operator Capacity(int value) => new(value);
    
    public static Capacity Create(int value)
    {
        return new Capacity(value);
    }
}