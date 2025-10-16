namespace Domain.Model;

public class MecanographicNumber
{
    
    public String Number { get; set; }

    MecanographicNumber(String number)
    {
        
        if (string.IsNullOrWhiteSpace(number))
        {
            throw new ArgumentException("Mecanographic Number cannot be null or empty.", nameof(number));
        }
        
        Number = number;
    }
    
}