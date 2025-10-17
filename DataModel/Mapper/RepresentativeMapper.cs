using DomainRepresentative = Domain.Model.Representative.Representative;
using Domain.Model.Representative;
using DataModel.Model.Representative;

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
                IsActive = rep.IsActive
            };
        }

        // DataModel to Domain conversion
        public static DomainRepresentative ToDomain(RepresentativeDataModel rep)
        {
            return new DomainRepresentative
            {
                Id = new RepresentativeId(rep.Id),
                Name = new Name(rep.Name),
                CitizenId = new CitizenId(rep.CitizenId),
                Nationality = new Nationality(rep.Nationality),
                Email = new Email(rep.Email),
                Phone = new Phone(rep.Phone),
                IsActive = rep.IsActive
            };
        }
    }
}
