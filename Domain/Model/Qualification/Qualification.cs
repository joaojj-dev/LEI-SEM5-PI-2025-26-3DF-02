namespace Domain.Model.Qualification;

// Qualification aggregate representing a qualification in the domain
public class Qualification
{
    // Unique identifier of the qualification (value object)
    public QualificationId Id { get; private set; }
    
    // Unique code of the qualification (value object)
    public QualificationCode Code { get; private set; }
    
    // Descriptive name of the qualification (value object)
    public QualificationName Name { get; private set; }
    
    // Optional description of the qualification (value object)
    public QualificationDescription Description { get; private set; }
    
    // Creation date/time of the qualification (value object)
    public QualificationCreatedTime CreatedTime { get; private set; }
    
    // Last update date/time of the qualification (value object)
    public QualificationUpdatedTime UpdatedTime { get; private set; }

    // Constructor for creating a new qualification
    public Qualification(QualificationId id, QualificationCode code, QualificationName name, 
        QualificationDescription description)
    {
        Id = id;
        Code = code;
        Name = name;
        Description = description;
        CreatedTime = new QualificationCreatedTime(DateTime.UtcNow);
        UpdatedTime = new QualificationUpdatedTime(DateTime.UtcNow);
    }

    // Empty constructor for EF Core (required for database mapping)
    private Qualification() { }

    // Updates the name of the qualification
    public void UpdateName(QualificationName name)
    {
        Name = name;
        UpdatedTime = new QualificationUpdatedTime(DateTime.UtcNow);
    }

    // Updates the description of the qualification
    public void UpdateDescription(QualificationDescription description)
    {
        Description = description;
        UpdatedTime = new QualificationUpdatedTime(DateTime.UtcNow);
    }
}