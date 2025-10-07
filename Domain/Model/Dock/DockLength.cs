namespace Domain.Model.Dock;

public class DockLength
{
    public double Length { get; private set; }

    public DockLength(double length)
    {
        if (length <= 0)
        {
            throw new ArgumentException("DockLength must be a positive number.", nameof(length));
        }

        Length = length;
    }
}