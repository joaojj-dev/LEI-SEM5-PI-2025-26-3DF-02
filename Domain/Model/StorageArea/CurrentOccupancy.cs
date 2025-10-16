namespace Domain.Model.StorageArea;

public class CurrentOccupancy
{
    public int Value { get; }
    public CurrentOccupancy(int value, int maxCapacity)
    {
        if (value < 0 || value > maxCapacity)
            throw new ArgumentException("Invalid current occupancy.");
        Value = value;
    }
}