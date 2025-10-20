namespace Domain.Model.Qualification;

// Value object representing the description of a qualification
public class QualificationDescription
{
    // Internal value of the qualification's description
    public string Description { get; private set; }

    // Allows description to be optional (can be empty)
    public QualificationDescription(string description)
    {
        if (description != null && description.Length > 500)
        {
            throw new ArgumentException("QualificationDescription cannot exceed 500 characters.", nameof(description));
        }

        Description = description?.Trim() ?? string.Empty;
    }
}