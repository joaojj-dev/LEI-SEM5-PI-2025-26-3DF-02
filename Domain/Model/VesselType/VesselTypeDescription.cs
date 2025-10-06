namespace Domain.Model.VesselType;

public class VesselTypeDescription
{
    public long Id;
    
    private string _value;
    public string Value
    {
        get { return _value; }
    }

    public VesselTypeDescription(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("VesselType description is required", nameof(value));
        _value = value.Trim();
    }

    public bool UpdateValue(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("VesselType description is required", nameof(value));
        
        _value = value.Trim();
        return true;
    }

    public static implicit operator string(VesselTypeDescription description) => description.Value;
    public static implicit operator VesselTypeDescription(string value) => new(value);
    
    public static VesselTypeDescription Create(string value)
    {
        return new VesselTypeDescription(value);
    }
}