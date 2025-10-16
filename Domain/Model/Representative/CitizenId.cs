namespace Domain.Model.Representative;

public class CitizenId
{
    public string Value { get; private set; }
    public CitizenId(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("CitizenId cannot be empty.");
        if (value.Length > 50)
            throw new ArgumentException("CitizenId is too long.");
        Value = value;
    }
    
    private CitizenId() { }
    
    public override bool Equals(object? obj) => obj is CitizenId other && Value == other.Value;
    
    public override int GetHashCode() => Value.GetHashCode();
    
    public override string ToString() => Value;
}