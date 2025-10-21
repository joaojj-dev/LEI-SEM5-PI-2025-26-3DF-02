namespace Domain.Factory;

using Domain.Model;
using Domain.Model.Organization;
using Domain.Model.Staff;
using Domain.Model.Representative;
using Domain.Model.Qualification;

public class StaffFactory : IStaffFactory
{
    public Staff CreateStaff(
        long id,
        string mecanographicNumber,
        string shortName,
        string email,
        string phone,
        List<int> qualificationIds,
        long organizationId)
    {
        var mecNumber = new MecanographicNumber(mecanographicNumber);
        var name = new ShortName(shortName);
        var emailObj = new Email(email);
        var phoneObj = new Phone(phone);
        var qualificationIdsList = qualificationIds?.Select(q => new QualificationId(q)).ToList() 
                                 ?? new List<QualificationId>();
        var orgId = new OrganizationId(organizationId);
        
        var emptySchedule = new DailySchedule(new List<TimeSlot>());
        var operationalWindow = new OperationalWindow(
            emptySchedule, emptySchedule, emptySchedule, emptySchedule,
            emptySchedule, emptySchedule, emptySchedule
        );

        if (id <= 0)
        {
            return new Staff(mecNumber, name, emailObj, phoneObj, qualificationIdsList, operationalWindow, orgId);
        }
        
        var staffId = new StaffId(id);
        return new Staff(staffId, mecNumber, name, emailObj, phoneObj, qualificationIdsList, operationalWindow, orgId);
    }
}
