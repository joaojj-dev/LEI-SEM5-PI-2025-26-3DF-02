namespace Domain.Model.StorageArea;

public class ServedDocks
{
    public List<int> Value { get; }
    public ServedDocks(List<int> value)
    {
        if (value == null || value.Count == 0)
            throw new ArgumentException("Invalid served docks.");
        Value = value;
        
        if(value.Any(d => d <= 0))
            throw new ArgumentException("Invalid served docks.");
    }
}