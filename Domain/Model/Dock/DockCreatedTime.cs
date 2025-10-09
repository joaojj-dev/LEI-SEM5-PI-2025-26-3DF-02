namespace Domain.Model.Dock;

public class DockCreatedTime
{
    public DateTime CreatedTime { get; private set; }
    
    //Constructor that sets the created time to the current time if no value is provided
    public DockCreatedTime()
    {
        CreatedTime = DateTime.UtcNow; // Uses UTC to avoid timezone issues
    }

    public DockCreatedTime(DateTime createdTime)
    {
        // Validation: cannot be created in the future
        if (createdTime > DateTime.UtcNow)
        {
            throw new ArgumentException("Dock created time cannot be in the future.", nameof(createdTime));
        }

        // Validation: cannot be before 1900
        if (createdTime < new DateTime(1900, 1, 1))
        {
            throw new ArgumentException("Dock created time cannot be before the year 1900.", nameof(createdTime));
        }

        CreatedTime = createdTime; // Assigns the validated value
    }
}