namespace Domain.Model.Qualification;

// Value object representing the unique code of a qualification
public class QualificationCode
{
    // Internal value of the qualification's code
    public string Code { get; private set; }

    // Ensures that the code is not null or empty
    public QualificationCode(string code)
    {
        if (string.IsNullOrWhiteSpace(code))
        {
            throw new ArgumentException("QualificationCode cannot be null or empty.", nameof(code));
        }

        if (code.Length > 50)
        {
            throw new ArgumentException("QualificationCode cannot exceed 50 characters.", nameof(code));
        }

        Code = code.Trim().ToUpper();
    }
}