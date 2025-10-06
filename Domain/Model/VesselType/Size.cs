namespace Domain.Model.VesselType;

public class Size
{
    public long Id;
    
    private double _value;
    public double Value
    {
        get { return _value; }
    }

    public Size(double value)
    {
        if (value <= 0)
            throw new ArgumentException("Size must be positive", nameof(value));
        _value = value;
    }

    public bool UpdateValue(double value)
    {
        if (value <= 0)
            throw new ArgumentException("Size must be positive", nameof(value));
        
        _value = value;
        return true;
    }

    public static implicit operator double(Size size) => size.Value;
    public static implicit operator Size(double value) => new(value);
    
    public static Size Create(double value)
    {
        return new Size(value);
    }
}