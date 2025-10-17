using Domain.Model.Organization;

namespace Domain.IRepository
{
    public interface IOrganizationRepository
    {
        Organization GetById(OrganizationId id);
        IEnumerable<Organization> GetAll();
        Organization Add(Organization organization);
        void Update(Organization organization);
    }
}
