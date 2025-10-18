namespace Domain.Model.Staff;

public class Qualification
{
    public string QualificationName { get; set; }

    public Qualification(string qualificationName)
    {
        if (string.IsNullOrWhiteSpace(qualificationName))
        {
            throw new ArgumentException("Qualification cannot be null or empty.", nameof(qualificationName));
        }
        
        QualificationName = qualificationName;
    }

    protected Qualification() { }

    public override bool Equals(object? obj) => obj is Qualification other && QualificationName == other.QualificationName;
    public override int GetHashCode() => QualificationName.GetHashCode();
    public override string ToString() => QualificationName;
}