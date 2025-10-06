namespace Domain.Model.VesselType;

public class VesselTypeId
{
    public long Id;
    
    private int _value;
    public int Value
    {
        get { return _value; }
    }

    public VesselTypeId(int value)
    {
        if (value < 0)
            throw new ArgumentException("VesselType ID must be non-negative", nameof(value));
        _value = value;
    }

    public bool UpdateValue(int value)
    {
        if (value < 0)
            throw new ArgumentException("VesselType ID must be non-negative", nameof(value));
        
        _value = value;
        return true;
    }

    public static implicit operator int(VesselTypeId id) => id.Value;
    public static implicit operator VesselTypeId(int value) => new(value);
    
    public static VesselTypeId Create(int value)
    {
        return new VesselTypeId(value);
    }
}