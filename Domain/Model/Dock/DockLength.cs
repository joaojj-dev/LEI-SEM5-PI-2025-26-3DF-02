namespace Domain.Model.Dock;

// Value object representing the length of the dock (in meters)
public class DockLength
{
    // Numeric value of the length
    public double Length { get; private set; }

    // Ensures that the length is a positive number
    public DockLength(double length)
    {
        if (length <= 0)
        {
            throw new ArgumentException("DockLength must be a positive number.", nameof(length));
        }

        Length = length;
    }
}