namespace Domain.Model.VesselType;

public class VesselTypeName
{
    public long Id;
    
    private string _value;
    public string Value
    {
        get { return _value; }
    }

    public VesselTypeName(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("VesselType name is required", nameof(value));
        _value = value.Trim();
    }

    public bool UpdateValue(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("VesselType name is required", nameof(value));
        
        _value = value.Trim();
        return true;
    }

    public static implicit operator string(VesselTypeName name) => name.Value;
    public static implicit operator VesselTypeName(string value) => new(value);
    
    public static VesselTypeName Create(string value)
    {
        return new VesselTypeName(value);
    }
}