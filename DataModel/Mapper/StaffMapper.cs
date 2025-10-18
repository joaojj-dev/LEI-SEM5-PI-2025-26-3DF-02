namespace DataModel.Mapper;

using DataModel.Model;
using Domain.Model;
using Domain.Model.Organization;
using Domain.Model.Staff;
using Domain.Model.Representative;

public class StaffMapper
{
    public static StaffDataModel ToDataModel(Staff staff)
    {
        return new StaffDataModel
        {
            Id = staff.Id?.Value ?? 0,
            MecanographicNumber = staff.MecanographicNumber.Number,
            ShortName = staff.ShortName.Value,
            Email = staff.Email.Value,
            Phone = staff.Phone.Value,
            Qualifications = string.Join(",", staff.Qualifications.Select(q => q.QualificationName)),
            Status = (int)staff.Status,
            OrganizationId = staff.OrganizationId.Value
        };
    }

    public static Staff ToDomain(StaffDataModel dataModel)
    {
        var qualifications = string.IsNullOrWhiteSpace(dataModel.Qualifications)
            ? new List<Qualification>()
            : dataModel.Qualifications
                .Split(',', StringSplitOptions.RemoveEmptyEntries)
                .Select(q => new Qualification(q.Trim()))
                .ToList();

        return new Staff(
            new StaffId(dataModel.Id),
            new MecanographicNumber(dataModel.MecanographicNumber),
            new ShortName(dataModel.ShortName),
            new Email(dataModel.Email),
            new Phone(dataModel.Phone),
            qualifications,
            new OrganizationId(dataModel.OrganizationId),
            (StaffStatus)dataModel.Status
        );
    }
}
