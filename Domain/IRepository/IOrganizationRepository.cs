using Domain.Model;

namespace Domain.IRepository
{
    public interface IOrganizationRepository
    {
        Organization GetById(long id);
        IEnumerable<Organization> GetAll();
        Organization Add(Organization representative);
        void Update(Organization representative);
    }
}
