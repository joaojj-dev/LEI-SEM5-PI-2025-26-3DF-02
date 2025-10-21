namespace DataModel.Mapper;

using DataModel.Model;
using Domain.Model;
using Domain.Model.Organization;
using Domain.Model.Staff;
using Domain.Model.Representative;
using Domain.Model.Qualification;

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
            Qualifications = string.Join(",", staff.QualificationIds.Select(q => q.Value)),
            OperationalWindow = OperationalWindowSerializer.Serialize(staff.OperationalWindow),
            Status = (int)staff.Status,
            OrganizationId = staff.OrganizationId.Value
        };
    }

    public static Staff ToDomain(StaffDataModel dataModel)
    {
        var qualificationIds = new List<QualificationId>();
        
        if (!string.IsNullOrWhiteSpace(dataModel.Qualifications))
        {
            var qualificationParts = dataModel.Qualifications.Split(',', StringSplitOptions.RemoveEmptyEntries);
            
            foreach (var part in qualificationParts)
            {
                var trimmed = part.Trim();
                if (int.TryParse(trimmed, out var id))
                {
                    qualificationIds.Add(new QualificationId(id));
                }
            }
        }

        var operationalWindow = OperationalWindowSerializer.Deserialize(dataModel.OperationalWindow);

        return new Staff(
            new StaffId(dataModel.Id),
            new MecanographicNumber(dataModel.MecanographicNumber),
            new ShortName(dataModel.ShortName),
            new Email(dataModel.Email),
            new Phone(dataModel.Phone),
            qualificationIds,
            operationalWindow,
            new OrganizationId(dataModel.OrganizationId),
            (StaffStatus)dataModel.Status
        );
    }
}
