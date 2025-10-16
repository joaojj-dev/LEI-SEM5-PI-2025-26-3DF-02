using System.Text.RegularExpressions;

namespace Domain.Model.Representative;

public class Phone
{
    public string Value { get; private set;}
    public Phone(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Phone cannot be empty.");
        if (value.Length > 50)
            throw new ArgumentException("Phone is too long.");
        // Validação simples: só dígitos, espaços, +, -
        if (!Regex.IsMatch(value, @"^[\d\s\+\-]+$"))
            throw new ArgumentException("Invalid phone format.");
        Value = value;
    }
    private Phone() { }
    public override bool Equals(object? obj) => obj is Phone other && Value == other.Value;
    public override int GetHashCode() => Value.GetHashCode();
    public override string ToString() => Value;
}