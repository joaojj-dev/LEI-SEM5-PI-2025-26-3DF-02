namespace Domain.Model.Staff;

public class MecanographicNumber
{
    public string Number { get; set; }

    public MecanographicNumber(string number)
    {
        if (string.IsNullOrWhiteSpace(number))
        {
            throw new ArgumentException("Mecanographic Number cannot be null or empty.", nameof(number));
        }
        
        Number = number;
    }

    protected MecanographicNumber() { }

    public override bool Equals(object? obj) => obj is MecanographicNumber other && Number == other.Number;
    public override int GetHashCode() => Number.GetHashCode();
    public override string ToString() => Number;
}