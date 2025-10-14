namespace Domain.Model.Dock;

// Value object representing the last update date/time of the dock
public class DockUpdatedTime
{
    // Moment when the dock was last updated
    public DateTime UpdatedTime { get; private set; }

    // Constructor that explicitly sets the update instant
    public DockUpdatedTime(DateTime updatedTime)
    {
        UpdatedTime = updatedTime;
    }
}