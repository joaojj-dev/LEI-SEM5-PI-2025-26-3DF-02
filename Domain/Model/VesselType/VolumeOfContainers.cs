namespace Domain.Model.VesselType;

public class VolumeOfContainers
{
    public long Id;
    
    private double _value;
    public double Value
    {
        get { return _value; }
    }

    public VolumeOfContainers(double value)
    {
        if (value < 0)
            throw new ArgumentException("Volume of containers must be non-negative", nameof(value));
        _value = value;
    }

    public bool UpdateValue(double value)
    {
        if (value < 0)
            throw new ArgumentException("Volume of containers must be non-negative", nameof(value));
        
        _value = value;
        return true;
    }

    public static implicit operator double(VolumeOfContainers volume) => volume.Value;
    public static implicit operator VolumeOfContainers(double value) => new(value);
    
    public static VolumeOfContainers Create(double value)
    {
        return new VolumeOfContainers(value);
    }
}