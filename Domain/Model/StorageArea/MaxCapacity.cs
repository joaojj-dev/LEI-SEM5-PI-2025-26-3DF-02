namespace Domain.Model.StorageArea;

public class MaxCapacity
{
    public int Value { get; }
    public MaxCapacity(int value)
    {
        if (value <= 0)
            throw new ArgumentException("Invalid value for maximum capacity.");
        Value = value;
    }
}