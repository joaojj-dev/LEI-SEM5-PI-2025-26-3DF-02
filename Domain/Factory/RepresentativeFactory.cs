using Domain.Model.Representative;
using Domain.Model.Organization;
using Domain.IRepository;

namespace Domain.Factory
{
    public class RepresentativeFactory : IRepresentativeFactory
    {
        private readonly IRepresentativeRepository _repository;

        public RepresentativeFactory(IRepresentativeRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
        }

        public Representative Create(
            Name name,
            CitizenId citizenId,
            Nationality nationality,
            Email email,
            Phone phone,
            OrganizationId organizationId,
            State? state = null)
        {
            if (_repository.ExistsByEmail(email.Value))
                throw new InvalidOperationException($"Representative with email '{email.Value}' already exists.");

            if (_repository.ExistsByCitizenId(citizenId.Value))
                throw new InvalidOperationException($"Representative with citizen ID '{citizenId.Value}' already exists.");

            if (_repository.ExistsByPhone(phone.Value))
                throw new InvalidOperationException($"Representative with phone '{phone.Value}' already exists.");

            return new Representative(
                new RepresentativeId(0),
                name,
                citizenId,
                nationality,
                email,
                phone,
                organizationId,
                state ?? new State(true)
            );
        }
    }
}