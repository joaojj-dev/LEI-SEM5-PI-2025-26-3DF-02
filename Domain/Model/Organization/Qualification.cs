namespace Domain.Model;

public class Qualification
{
    
    public String QualificationName { get; set; }

    Qualification(String qualificationName)
    {
        
        if (string.IsNullOrWhiteSpace(qualificationName))
        {
            throw new ArgumentException("Qualification cannot be null or empty.", nameof(qualificationName));
        }
        
        QualificationName = qualificationName;
    }
    
}