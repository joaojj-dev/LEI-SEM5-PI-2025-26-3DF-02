using RepresentativeDataModel = DataModel.Model.Representative.RepresentativeDataModel;

namespace DataModel.Model
{
    public class OrganizationDataModel
    {
        public long Id { get; set; }
        public string LegalName { get; set; }
        public string AlternateName { get; set; }
        public string TaxNumber { get; set; }
        public string IdSao { get; set; }
        public List<RepresentativeDataModel> Representatives { set; get;}
    }
}
