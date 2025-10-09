namespace Domain.Model.Dock;

public class DockMaxDraft
{
    public double MaxDraft { get; private set; }

    public DockMaxDraft(double maxDraft)
    {
        if (maxDraft <= 0)
        {
            throw new ArgumentException("DockMaxDraft must be greater than zero", nameof(maxDraft));
        }

        MaxDraft = maxDraft;
    }
}