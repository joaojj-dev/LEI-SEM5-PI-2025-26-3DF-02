namespace Domain.Model.Dock;

// Value object representing the water depth at the dock (in meters)
public class DockDepth
{
    // Numeric value of the depth
    public double Depth { get; private set; }

    // Ensures that the depth is a positive number
    public DockDepth(double depth)
    {
        if (depth <= 0)
        {
            throw new ArgumentException("DockDepth must be a positive number.", nameof(depth));
        }

        Depth = depth;
    }
}