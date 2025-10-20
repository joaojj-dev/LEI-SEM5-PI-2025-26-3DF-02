using DomainRepresentative = Domain.Model.Representative.Representative;
using Domain.Model.Representative;
using Domain.Model.Organization;
using DataModel.Model.Representative;
using Domain.Model;

namespace DataModel.Mapper
{
    public static class RepresentativeMapper
    {
        // Domain to DataModel conversion
        public static RepresentativeDataModel ToDataModel(DomainRepresentative rep)
        {
            return new RepresentativeDataModel
            {
                Id = rep.Id.Value,
                Name = rep.Name.Value,
                CitizenId = rep.CitizenId.Value,
                Nationality = rep.Nationality.Value,
                Email = rep.Email.Value,
                Phone = rep.Phone.Value,
                IsActive = rep.State.Value,
                OrganizationId = rep.OrganizationId.Value
            };
        }

        // DataModel to Domain conversion
        public static DomainRepresentative ToDomain(RepresentativeDataModel rep)
        {
            return new DomainRepresentative(
                new RepresentativeId(rep.Id),
                new Name(rep.Name),
                new CitizenId(rep.CitizenId),
                new Nationality(rep.Nationality),
                new Email(rep.Email),
                new Phone(rep.Phone),
                new OrganizationId(rep.OrganizationId),
                new State(rep.IsActive)
            );
        }
    }
}
