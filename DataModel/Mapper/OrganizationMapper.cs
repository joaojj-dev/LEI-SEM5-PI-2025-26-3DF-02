using DataModel.Model;
using DataModel.Model.Representative;
using DomainOrganization = Domain.Model.Organization.Organization;
using Domain.Model.Organization;
using Domain.Model.Representative;

namespace DataModel.Mapper
{
    public static class OrganizationMapper
    {
        public static DomainOrganization ToDomain(OrganizationDataModel org)
        {
            return new DomainOrganization
            {
                Id = new OrganizationId(org.Id),
                LegalName = new LegalName(org.LegalName),
                AlternateName = new AlternateName(org.AlternateName),
                TaxNumber = new TaxNumber(org.TaxNumber),
                IdSao = new IdSAO(org.IdSao),
                Representatives = org.Representatives?.Select(RepresentativeMapper.ToDomain).ToList() ?? new List<Representative>(),
                Staff = org.Staff?.Select(StaffMapper.ToDomain).ToList() ?? new List<Domain.Model.Staff.Staff>()
            };
        }
        
        public static OrganizationDataModel ToDataModel(DomainOrganization org)
        {
            return new OrganizationDataModel
            {
                Id = org.Id.Value,
                LegalName = org.LegalName.Value,
                AlternateName = org.AlternateName.Value,
                TaxNumber = org.TaxNumber.Num,
                IdSao = org.IdSao.Id,
                Representatives = org.Representatives?.Select(RepresentativeMapper.ToDataModel).ToList() ?? new List<RepresentativeDataModel>(),
                Staff = org.Staff?.Select(StaffMapper.ToDataModel).ToList() ?? new List<StaffDataModel>()
            };
        }
    }
}
