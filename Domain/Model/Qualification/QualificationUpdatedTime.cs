namespace Domain.Model.Qualification;

// Value object representing the last update timestamp of a qualification
public class QualificationUpdatedTime
{
    // Internal value of the update timestamp
    public DateTime UpdatedTime { get; private set; }

    // Sets the update time (typically to current UTC time)
    public QualificationUpdatedTime(DateTime updatedTime)
    {
        UpdatedTime = updatedTime;
    }

    // Empty constructor for EF Core
    private QualificationUpdatedTime() { }
}