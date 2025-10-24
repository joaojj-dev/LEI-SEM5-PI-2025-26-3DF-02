using CountryValidation;

namespace Domain.Model.Representative;


public class CitizenId
{
    // Lista de países cujos formatos de identificação vamos tentar validar.
    // Use inicializador correto para uma List<Country>.
    private List<Country> _countries = new List<Country>
    {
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
    };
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
            try
            {
                ValidationResult validationResult = validator.ValidateNationalIdentityCode(value, country);
                if (validationResult.IsValid)
                {
                    valid = true;
                    break;
                }
            }
            catch (NotSupportedException)
            {
                // Alguns validators não suportam todos os formatos e lançam NotSupportedException.
                // Ignorar e tentar o próximo país.
                // continue is redundant but kept for clarity.
                continue;
            }
            catch (Exception)
            {
                // Se ocorrer outro erro inesperado na validação para um país, ignoramos esse país
                // e continuamos. Não queremos que um validator defeituoso bloqueie a validação global.
                continue;
            }
         }
         if (!valid)
         {
             throw new ArgumentException("Invalid Citizen Id.");
         }   

         Value = value;
     }
     
     // Novo construtor: quando a nacionalidade é conhecida, tentamos validar apenas contra esse país.
    public CitizenId(string value, string nationality)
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

        // Tentar interpretar a nacionalidade como membro do enum Country (p.ex. "PT", "BR").
        if (!string.IsNullOrWhiteSpace(nationality) && Enum.TryParse<Country>(nationality, true, out var parsedCountry))
        {
            try
            {
                var result = validator.ValidateNationalIdentityCode(value, parsedCountry);
                if (result.IsValid)
                {
                    Value = value;
                    return;
                }
                // se não for válido para o país indicado, lançar erro diretamente
                throw new ArgumentException("Invalid Citizen Id for the given nationality.");
            }
            catch (NotSupportedException)
            {
                // Se o validator específico não suporta o formato, fallback para tentativa geral.
            }
            catch (Exception)
            {
                // Qualquer outro erro: fallback para tentativa geral.
            }
        }

        // Fallback: tentar a validação contra a lista de países conhecida (com proteções contra exceções).
        Boolean valid = false;
        foreach (var country in _countries)
        {
            try
            {
                ValidationResult validationResult = validator.ValidateNationalIdentityCode(value, country);
                if (validationResult.IsValid)
                {
                    valid = true;
                    break;
                }
            }
            catch (NotSupportedException)
            {
                continue;
            }
            catch (Exception)
            {
                continue;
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
