using Domain.Model;
using Domain.Model.Organization;
using DataModel.Model.Representative;

namespace DataModel.Model
{
    public class OrganizationDataModel
    {
        public long Id { get; set; }
        public LegalName LegalName { get; set; }
        public AlternateName AlternateName { get; set; }
        public TaxNumber TaxNumber { get; set; }
        public IdSAO IdSao { get; set; }
        public List<RepresentativeDataModel> Representatives { set; get;}
        public List<StaffDataModel> Staff { set; get; }
    }
}
