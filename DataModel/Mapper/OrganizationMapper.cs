using DataModel.Model;
using Domain.Model;
using Domain.Model.Organization;

namespace DataModel.Mapper
{
    public static class OrganizationMapper
    {
        public static Organization ToDomain(OrganizationDataModel org)
        {
            return new Organization
            {
                Id = org.Id,
                LegalName = org.LegalName,
                AlternateName = org.AlternateName,
                TaxNumber = org.TaxNumber,
                IdSao = org.IdSao,
                Representatives = org.Representatives,
                Staff = org.Staff
            };
        }
        public static OrganizationDataModel ToDataModel(Organization org)
        {
            return new OrganizationDataModel
            {
                Id = org.Id,
                LegalName = org.LegalName,
                AlternateName = org.AlternateName,
                TaxNumber = org.TaxNumber,
                IdSao = org.IdSao,
                Representatives = org.Representatives,
                Staff = org.Staff
            };
        }
    }
}
