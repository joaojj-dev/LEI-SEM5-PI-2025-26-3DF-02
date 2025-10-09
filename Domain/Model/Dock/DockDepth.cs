namespace Domain.Model.Dock;

public class DockDepth
{
    public double Depth { get; private set; }

    public DockDepth(double depth)
    {
        if (depth <= 0)
        {
            throw new ArgumentException("DockDepth must be a positive number.", nameof(depth));
        }

        Depth = depth;
    }
}