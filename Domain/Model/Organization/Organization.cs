using RepresentativeEntity = Domain.Model.Representative.Representative;
using StaffEntity = Domain.Model.Staff.Staff;

namespace Domain.Model.Organization;

public class Organization : IOrganization
{
    public OrganizationId Id { get; set; }
    public LegalName LegalName { get; set; }
    public AlternateName AlternateName { get; set; }
    public TaxNumber TaxNumber { get; set; }
    public IdSAO IdSao { get; set; }
    public List<RepresentativeEntity> Representatives { set; get;}
    public List<StaffEntity> Staff { set; get;}

    public Organization()
    {
        LegalName = null;
        AlternateName = null;
        TaxNumber = null;
        IdSao = null;
        Representatives = new List<RepresentativeEntity>();
        Staff = new List<StaffEntity>();
    }
    
    public Organization(LegalName legalName, AlternateName alternateName, TaxNumber taxNumber, IdSAO idSao)
    {
        this.LegalName = legalName;
        this.AlternateName = alternateName;
        this.TaxNumber = taxNumber;
        this.IdSao = idSao;
        Representatives = new List<RepresentativeEntity>();
        Staff = new List<StaffEntity>();
    }
}