using Domain.Model;
namespace DataModel.Model
{
    public class OrganizationDataModel
    {
        public long Id { get; set; }
        public Name LegalName { get; set; }
        public Name AlternateName { get; set; }
        public TaxNumber TaxNumber { get; set; }
        public IdSAO IdSao { get; set; }
        public List<Domain.Model.Representative> Representatives { set; get;}
    }
}
