namespace Domain.Model.Organization;

public class TaxNumber
{
    
    public String Num { get; set; }

    public TaxNumber(String num)
    {
        if (string.IsNullOrWhiteSpace(num))
        {
            throw new ArgumentException("Tax Number cannot be null or empty.", nameof(num));
        }
        
        Num = num;
    }
    
    public override bool Equals(object? obj)
    {
        if (obj is TaxNumber other)
        {
            return Num == other.Num;
        }
        return false;
    }

    public override int GetHashCode()
    {
        return Num.GetHashCode();
    }
}