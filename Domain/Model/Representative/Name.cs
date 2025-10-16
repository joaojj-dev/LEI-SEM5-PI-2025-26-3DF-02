namespace Domain.Model.Representative;

public class Name
{
    public string Value { get; private set;}
    public Name(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Name cannot be empty.");
        if (value.Length > 200)
            throw new ArgumentException("Name is too long.");
        Value = value;
    }
    private Name() { }
    public override bool Equals(object? obj) => obj is Name other && Value == other.Value;
    public override int GetHashCode() => Value.GetHashCode();
    public override string ToString() => Value;
}