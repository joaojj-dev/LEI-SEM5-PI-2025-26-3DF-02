using Domain.Model;

namespace Domain.IRepository
{
    public interface IRepresentativeRepository
    {
        Representative GetById(long id);
        IEnumerable<Representative> GetAll();
        Representative Add(Representative representative);
        void Update(Representative representative);
        void Deactivate(long id);
        void Activate(long id);
    }
}
