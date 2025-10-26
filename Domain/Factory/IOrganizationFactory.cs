using Domain.Model.Organization;

namespace Domain.Factory;

using Domain.Model.Staff;

public interface IOrganizationFactory
{
    Organization CreateOrganization(
        string legalName,
        string alternateName,
        string taxNumber,
        string idSao
        );
}
