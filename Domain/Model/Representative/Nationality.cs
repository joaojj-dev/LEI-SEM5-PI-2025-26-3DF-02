namespace Domain.Model.Representative;

public class Nationality
{
    public string Value { get; private set;}
    public Nationality(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Nationality cannot be empty.");
        if (value.Length > 100)
            throw new ArgumentException("Nationality is too long.");
        Value = value;
    }
    private Nationality() { }
    public override bool Equals(object? obj) => obj is Nationality other && Value == other.Value;
    public override int GetHashCode() => Value.GetHashCode();
    public override string ToString() => Value;
}