namespace Domain.Model;
public class Organization : IOrganization
{
    public long Id { get; set; }
    public Name LegalName { get; set; }
    public Name AlternateName { get; set; }
    public TaxNumber TaxNumber { get; set; }
    public IdSAO IdSao { get; set; }
    public List<Representative> Representatives { set; get;}

    public Organization()
    {
        LegalName = null;
        AlternateName = null;
        TaxNumber = null;
        IdSao = null;
        Representatives = new List<Representative>();
    }

    public Organization(Name legalName, Name alternateName, TaxNumber taxNumber, IdSAO idSao)
    {
        this.LegalName = legalName;
        this.AlternateName = alternateName;
        this.TaxNumber = taxNumber;
        this.IdSao = idSao;
        Representatives = new List<Representative>();
    }
}