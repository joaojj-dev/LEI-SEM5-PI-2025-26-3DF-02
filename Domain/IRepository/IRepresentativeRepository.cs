using Domain.Model.Representative;

namespace Domain.IRepository
{
    public interface IRepresentativeRepository
    {
        Representative GetById(RepresentativeId id);
        IEnumerable<Representative> GetAll();
        Representative Add(Representative representative);
        void Update(Representative representative);
        void Deactivate(RepresentativeId id);
        void Activate(RepresentativeId id);
    }
}
