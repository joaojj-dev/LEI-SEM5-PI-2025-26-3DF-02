namespace Domain.Model.VesselType;

public class MinDockLength
{
    public long Id;
    
    private double _value;
    public double Value
    {
        get { return _value; }
    }

    public MinDockLength(double value)
    {
        if (value <= 0)
            throw new ArgumentException("Minimum dock length must be positive", nameof(value));
        _value = value;
    }

    public bool UpdateValue(double value)
    {
        if (value <= 0)
            throw new ArgumentException("Minimum dock length must be positive", nameof(value));
        
        _value = value;
        return true;
    }

    public static implicit operator double(MinDockLength minDockLength) => minDockLength.Value;
    public static implicit operator MinDockLength(double value) => new(value);
    
    public static MinDockLength Create(double value)
    {
        return new MinDockLength(value);
    }
}