namespace Domain.Model.StorageArea;

public class DistancesToDocks
{
    public Dictionary<string, double> Value { get; }
    public DistancesToDocks(Dictionary<string, double> value)
    {
        if (value == null || value.Count == 0)
            throw new ArgumentException("Invalid distances to docks.");
        Value = value;
    }
}