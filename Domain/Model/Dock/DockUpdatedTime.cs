namespace Domain.Model.Dock;

public class DockUpdatedTime
{
    public DateTime UpdatedTime { get; private set; }

    public DockUpdatedTime(DateTime updatedTime)
    {
        UpdatedTime = updatedTime;
    }
}