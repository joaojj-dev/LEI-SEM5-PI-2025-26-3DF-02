namespace Domain.Model.VesselType;

public class MaxTiers
{
    public long Id;
    
    private int _value;
    public int Value
    {
        get { return _value; }
    }

    public MaxTiers(int value)
    {
        if (value <= 0)
            throw new ArgumentException("Max tiers must be positive", nameof(value));
        _value = value;
    }

    public bool UpdateValue(int value)
    {
        if (value <= 0)
            throw new ArgumentException("Max tiers must be positive", nameof(value));
        
        _value = value;
        return true;
    }

    public static implicit operator int(MaxTiers maxTiers) => maxTiers.Value;
    public static implicit operator MaxTiers(int value) => new(value);
    
    public static MaxTiers Create(int value)
    {
        return new MaxTiers(value);
    }
}