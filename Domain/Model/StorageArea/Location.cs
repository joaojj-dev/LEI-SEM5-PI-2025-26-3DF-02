namespace Domain.Model.StorageArea;

public class Location
{
    public string Value { get; }
    public Location(string value)
    {
        if (string.IsNullOrWhiteSpace(value) || value.Length > 50)
            throw new ArgumentException("Invalid location.");
        Value = value;
    }
}