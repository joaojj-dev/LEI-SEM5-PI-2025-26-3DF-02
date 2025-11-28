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
        bool Delete(RepresentativeId id);
        bool ExistsByEmail(string email);
        bool ExistsByEmailExcludingId(long id, string email);
        bool ExistsByCitizenId(string citizenId);
        bool ExistsByCitizenIdExcludingId(long id, string citizenId);
        bool ExistsByPhone(string phone);
        bool ExistsByPhoneExcludingId(long id, string phone);
    }
}
