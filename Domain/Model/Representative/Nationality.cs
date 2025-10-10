namespace Domain.Model;

public class Nationality
{
    public string Value { get; }
    public Nationality(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Nationality cannot be empty.");
        if (value.Length > 100)
            throw new ArgumentException("Nationality is too long.");
        Value = value;
    }
    public override bool Equals(object? obj) => obj is Nationality other && Value == other.Value;
    public override int GetHashCode() => Value.GetHashCode();
    public override string ToString() => Value;
}