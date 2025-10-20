namespace Domain.Model.Qualification;

// Value object representing the creation timestamp of a qualification
public class QualificationCreatedTime
{
    // Internal value of the creation timestamp
    public DateTime CreatedTime { get; private set; }

    // Sets the creation time (typically to current UTC time)
    public QualificationCreatedTime(DateTime createdTime)
    {
        CreatedTime = createdTime;
    }

    // Empty constructor for EF Core
    private QualificationCreatedTime() { }
}