using System.Text.RegularExpressions;

namespace Domain.Model.Representative;

public class Email
{
    public string Value { get; private set;}
    public Email(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Email cannot be empty.");
        if (value.Length > 200)
            throw new ArgumentException("Email is too long.");
        if (!Regex.IsMatch(value, @"^[^@\s]+@[^@\s]+\.[^@\s]+$"))
            throw new ArgumentException("Invalid email format.");
        Value = value;
    }
    private Email() { }
    public override bool Equals(object? obj) => obj is Email other && Value == other.Value;
    public override int GetHashCode() => Value.GetHashCode();
    public override string ToString() => Value;
}