namespace Domain.Model.Qualification;

// Value object representing the descriptive name of a qualification
public class QualificationName
{
    // Internal value of the qualification's name
    public string Name { get; private set; }

    // Ensures that the name is not null or empty
    public QualificationName(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new ArgumentException("QualificationName cannot be null or empty.", nameof(name));
        }

        if (name.Length > 200)
        {
            throw new ArgumentException("QualificationName cannot exceed 200 characters.", nameof(name));
        }

        Name = name.Trim();
    }
}