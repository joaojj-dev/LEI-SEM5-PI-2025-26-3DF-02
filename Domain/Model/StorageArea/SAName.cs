namespace Domain.Model;

public class SAName
{
    public string Value { get; }

    public SAName(string value)
    {
        if (string.IsNullOrWhiteSpace(value) || value.Length > 50)
            throw new ArgumentException("Name is required and cannot exceed 50 characters.");
        Value = value;
    }
}