namespace Domain.Model.Dock;

// Value object representing the maximum draft allowed at the dock (in meters)
public class DockMaxDraft
{
    // Numeric value of the maximum draft
    public double MaxDraft { get; private set; }

    // Ensures that the maximum draft is greater than zero
    public DockMaxDraft(double maxDraft)
    {
        if (maxDraft <= 0)
        {
            throw new ArgumentException("DockMaxDraft must be greater than zero", nameof(maxDraft));
        }

        MaxDraft = maxDraft;
    }
}