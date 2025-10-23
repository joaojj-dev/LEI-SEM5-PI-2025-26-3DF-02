using DataModel.Model;
using Domain.Model.Organization;

namespace DataModel.Mapper
{
    public static class OrganizationMapper
    {
        public static Organization ToDomain(OrganizationDataModel org)
        {
            return new Organization
            {
                Id = org.Id > 0 ? new OrganizationId(org.Id) : new OrganizationId(),
                LegalName = org.LegalName,
                AlternateName = org.AlternateName,
                TaxNumber = org.TaxNumber,
                IdSao = org.IdSao,
                Representatives = org.Representatives?.Select(RepresentativeMapper.ToDomain).ToList() ?? new List<Domain.Model.Representative.Representative>(),
                Staff = org.Staff?.Select(StaffMapper.ToDomain).ToList() ?? new List<Domain.Model.Staff.Staff>()
            };
        }
        
        public static OrganizationDataModel ToDataModel(Organization org)
        {
            return new OrganizationDataModel
            {
                Id = org.Id.Value,
                LegalName = org.LegalName,
                AlternateName = org.AlternateName,
                TaxNumber = org.TaxNumber,
                IdSao = org.IdSao,
                Representatives = org.Representatives?.Select(RepresentativeMapper.ToDataModel).ToList() ?? new List<DataModel.Model.Representative.RepresentativeDataModel>(),
                Staff = org.Staff?.Select(StaffMapper.ToDataModel).ToList() ?? new List<DataModel.Model.StaffDataModel>()
            };
        }
    }
}
