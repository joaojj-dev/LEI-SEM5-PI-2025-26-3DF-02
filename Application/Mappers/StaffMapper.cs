using Domain.Model.Representative;

namespace Application.Mappers;

using Application.DTO.Staff;
using Domain.Model;
using Domain.Model.Organization;
using Domain.Model.Staff;
using Domain.Model.Qualification;

public class StaffMapper
{
    public static StaffDTO ToDTO(Staff staff, IEnumerable<Qualification> qualifications)
    {
        var qualificationDict = qualifications.ToDictionary(q => q.Id.Value, q => q.Name.Name);
        
        return new StaffDTO
        {
            Id = staff.Id.Value,
            MecanographicNumber = staff.MecanographicNumber.Number,
            ShortName = staff.ShortName.Value,
            Email = staff.Email.Value,
            Phone = staff.Phone.Value,
            QualificationNames = staff.QualificationIds
                .Where(qId => qualificationDict.ContainsKey(qId.Value))
                .Select(qId => qualificationDict[qId.Value])
                .ToList(),
            Schedule = OperationalWindowMapper.ToScheduleDTO(staff.OperationalWindow),
            Status = staff.Status.ToString(),
            OrganizationId = staff.OrganizationId.Value
        };
    }

    public static Staff ToDomain(CreateStaffDTO dto)
    {
        var qualificationIds = dto.QualificationIds?.Select(id => new QualificationId(id)).ToList() 
                             ?? new List<QualificationId>();
        
        var operationalWindow = OperationalWindowMapper.ToDomain(dto.OperationalWindow);

        return new Staff(
            new MecanographicNumber(dto.MecanographicNumber),
            new ShortName(dto.ShortName),
            new Email(dto.Email),
            new Phone(dto.Phone),
            qualificationIds,
            operationalWindow,
            new OrganizationId(dto.OrganizationId)
        );
    }
}
