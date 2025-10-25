using Domain.Model.Representative;
using Domain.Model.Organization;

namespace Domain.Factory
{
    public interface IRepresentativeFactory
    {
        Representative Create(
            Name name,
            CitizenId citizenId,
            Nationality nationality,
            Email email,
            Phone phone,
            OrganizationId organizationId,
            State? state = null
        );
    }
}