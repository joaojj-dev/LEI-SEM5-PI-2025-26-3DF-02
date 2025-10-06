namespace Domain.Model.VesselType;

public class MaxRows
{
    public long Id;
    
    private int _value;
    public int Value
    {
        get { return _value; }
    }

    public MaxRows(int value)
    {
        if (value <= 0)
            throw new ArgumentException("Max rows must be positive", nameof(value));
        _value = value;
    }

    public bool UpdateValue(int value)
    {
        if (value <= 0)
            throw new ArgumentException("Max rows must be positive", nameof(value));
        
        _value = value;
        return true;
    }

    public static implicit operator int(MaxRows maxRows) => maxRows.Value;
    public static implicit operator MaxRows(int value) => new(value);
    
    public static MaxRows Create(int value)
    {
        return new MaxRows(value);
    }
}