using DataModel.Model.Representative;

namespace DataModel.Model
{
    public class OrganizationDataModel
    {
        public long Id { get; set; }
        public string LegalName { get; set; }
        public string AlternateName { get; set; }
        public string TaxNumber { get; set; }
        public string IdSao { get; set; }
        public List<RepresentativeDataModel> Representatives { set; get; }
        public List<StaffDataModel> Staff { set; get; }
    }
}
