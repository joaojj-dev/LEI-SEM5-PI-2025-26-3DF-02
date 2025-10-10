namespace Domain.Model;

public class CitizenId
{
    public string Value { get; }
    public CitizenId(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("CitizenId cannot be empty.");
        if (value.Length > 50)
            throw new ArgumentException("CitizenId is too long.");
        Value = value;
    }
    
    public override bool Equals(object? obj) => obj is CitizenId other && Value == other.Value;
    
    public override int GetHashCode() => Value.GetHashCode();
    
    public override string ToString() => Value;
}