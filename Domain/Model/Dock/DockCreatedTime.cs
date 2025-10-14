namespace Domain.Model.Dock;

// Value object representing the creation date/time of the dock
public class DockCreatedTime
{
    // Moment when the dock was created (UTC to avoid timezone issues)
    public DateTime CreatedTime { get; private set; }
    
    // Parameterless constructor automatically sets to current moment (UTC)
    public DockCreatedTime()
    {
        CreatedTime = DateTime.UtcNow; // Uses UTC for consistency
    }

    // Constructor that receives a specific instant and validates it
    public DockCreatedTime(DateTime createdTime)
    {
        // Validation: cannot be in the future
        if (createdTime > DateTime.UtcNow)
        {
            throw new ArgumentException("Dock creation date cannot be in the future.", nameof(createdTime));
        }

        // Validation: cannot be before 1900
        if (createdTime < new DateTime(1900, 1, 1))
        {
            throw new ArgumentException("Dock creation date cannot be before 1900.", nameof(createdTime));
        }

        CreatedTime = createdTime; // Assignment of validated value
    }

    public override string ToString() => CreatedTime.ToString("yyyy-MM-dd HH:mm:ss UTC");
}