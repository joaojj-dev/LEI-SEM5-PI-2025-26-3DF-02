namespace Application.Mappers;

using Application.DTO.Staff;
using Domain.Model;
using Domain.Model.Organization;
using Domain.Model.Staff;
using Domain.Model.Representative;

public class StaffMapper
{
    public static StaffDTO ToDTO(Staff staff)
    {
        return new StaffDTO
        {
            Id = staff.Id.Value,
            MecanographicNumber = staff.MecanographicNumber.Number,
            ShortName = staff.ShortName.Value,
            Email = staff.Email.Value,
            Phone = staff.Phone.Value,
            Qualifications = staff.Qualifications.Select(q => q.QualificationName).ToList(),
            Status = staff.Status.ToString(),
            OrganizationId = staff.OrganizationId.Value
        };
    }

    public static Staff ToDomain(CreateStaffDTO dto)
    {
        var qualifications = dto.Qualifications?.Select(q => new Qualification(q)).ToList() 
                             ?? new List<Qualification>();

        return new Staff(
            new MecanographicNumber(dto.MecanographicNumber),
            new ShortName(dto.ShortName),
            new Email(dto.Email),
            new Phone(dto.Phone),
            qualifications,
            new OrganizationId(dto.OrganizationId)
        );
    }
}
