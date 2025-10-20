using CountryValidation;

namespace Domain.Model;


public class CitizenId
{
    private List<Country> _countries =
    [
        Country.AD,
        Country.AL,
        Country.AM,
        Country.AR,
        Country.AT,
        Country.AU,
        Country.AZ,
        Country.BA,
        Country.BE,
        Country.BG,
        Country.BH,
        Country.BO,
        Country.BR,
        Country.BY,
        Country.CA,
        Country.CL,
        Country.CN,
        Country.CO,
        Country.CR,
        Country.CU,
        Country.HR,
        Country.CY,
        Country.CZ,
        Country.DK,
        Country.DO,
        Country.EC,
        Country.EE,
        Country.FI,
        Country.FO,
        Country.FR,
        Country.DE,
        Country.GR,
        Country.GB,
        Country.GT,
        Country.HU,
        Country.ID,
        Country.IE,
        Country.IL,
        Country.IN,
        Country.IS,
        Country.IT,
        Country.JP,
        Country.KR,
        Country.KZ,
        Country.LV,
        Country.LT,
        Country.LU,
        Country.MT,
        Country.MC,
        Country.MD,
        Country.ME,
        Country.MK,
        Country.MU,
        Country.NL,
        Country.NO,
        Country.NZ,
        Country.PE,
        Country.PH,
        Country.PK,
        Country.PL,
        Country.PT,
        Country.PY,
        Country.RO,
        Country.RS,
        Country.RU,
        Country.SK,
        Country.SI,
        Country.SM,
        Country.SV,
        Country.TH,
        Country.TR,
        Country.TW,
        Country.ES,
        Country.CH,
        Country.SE,
        Country.US,
        Country.UA,
        Country.UY,
        Country.VE,
        Country.ZA
    ];
    public string Value { get; }

    public CitizenId(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            throw new ArgumentException("CitizenId cannot be empty.");
        }
        if (value.Length > 50)
        {
            throw new ArgumentException("CitizenId is too long."); 
        }

        CountryValidator validator = new CountryValidator();
        Boolean valid = false;
        foreach (var country in _countries)
        {
            ValidationResult validationResult = validator.ValidateNationalIdentityCode(value, country);
            if (validationResult.IsValid)
            {
                valid = true;
                break;
            }   
        }
        if (!valid)
        {
            throw new ArgumentException("Invalid Citizen Id.");
        }   

        Value = value;
    }
    
    public override bool Equals(object? obj) => obj is CitizenId other && Value == other.Value;
    
    public override int GetHashCode() => Value.GetHashCode();
    
    public override string ToString() => Value;
}