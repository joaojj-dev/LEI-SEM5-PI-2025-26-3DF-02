namespace Domain.Factory;

using Domain.Model;
using Domain.Model.Organization;
using Domain.Model.Staff;
using Domain.Model.Representative;

public class OrganizationFactory : IOrganizationFactory
{
    public Organization CreateOrganization(string legalName, string alternateName, string taxNumber, string idSao)
    {
        return new Organization(
                new LegalName(legalName),
                new AlternateName(alternateName),
                new TaxNumber(taxNumber),
                new IdSAO(idSao)
            );
    }
}
