using Domain.Model;
using Domain.Model.Organization;

namespace DataModel.Model
{
    public class OrganizationDataModel
    {
        public OrganizationId Id { get; set; }
        public LegalName LegalName { get; set; }
        public AlternateName AlternateName { get; set; }
        public TaxNumber TaxNumber { get; set; }
        public IdSAO IdSao { get; set; }
        public List<Domain.Model.Representative.Representative> Representatives { set; get;}
        public List<Domain.Model.Staff.Staff> Staff { set; get; }
    }
}
