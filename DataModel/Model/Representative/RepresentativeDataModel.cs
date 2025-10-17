using System;
using System;
namespace DataModel.Model.Representative
{
    public class RepresentativeDataModel
    {
        public long Id { get; set; }
        public string Name { get; set; }
        public string CitizenId { get; set; }
        public string Nationality { get; set; }
        public string Email { get; set; }
        public string Phone { get; set; }
        public bool IsActive { get; set; }
        public long OrganizationId { get; set; }
    }
}
