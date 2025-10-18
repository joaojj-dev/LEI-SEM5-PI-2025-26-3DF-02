namespace Domain.Factory;

using Domain.Model;
using Domain.Model.Organization;
using Domain.Model.Staff;
using Domain.Model.Representative;

public class StaffFactory : IStaffFactory
{
    public Staff CreateStaff(
        long id,
        string mecanographicNumber,
        string shortName,
        string email,
        string phone,
        List<string> qualifications,
        long organizationId)
    {
        var mecNumber = new MecanographicNumber(mecanographicNumber);
        var name = new ShortName(shortName);
        var emailObj = new Email(email);
        var phoneObj = new Phone(phone);
        var qualificationsList = qualifications?.Select(q => new Qualification(q)).ToList() 
                                 ?? new List<Qualification>();
        var orgId = new OrganizationId(organizationId);

        if (id <= 0)
        {
            return new Staff(mecNumber, name, emailObj, phoneObj, qualificationsList, orgId);
        }
        
        var staffId = new StaffId(id);
        return new Staff(staffId, mecNumber, name, emailObj, phoneObj, qualificationsList, orgId);
    }
}
