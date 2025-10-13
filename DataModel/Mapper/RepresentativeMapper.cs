using Domain.Model;
using DataModel.Model.Representative;

namespace DataModel.Mapper
{
    public static class RepresentativeMapper
    {
        public static RepresentativeDataModel ToDataModel(Representative rep)
        {
            return new RepresentativeDataModel
            {
                Id = rep.Id,
                Name = rep.Name.Value,
                CitizenId = rep.CitizenId.Value,
                Nationality = rep.Nationality.Value,
                Email = rep.Email.Value,
                Phone = rep.Phone.Value,
                IsActive = rep.IsActive
            };
        }

        public static Representative ToDomain(RepresentativeDataModel rep)
        {
            return new Representative
            {
                Id = rep.Id,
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


