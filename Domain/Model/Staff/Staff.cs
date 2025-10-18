namespace Domain.Model.Staff;

using Domain.Model;
using Domain.Model.Organization;
using Domain.Model.Representative;

public class Staff
{
    public StaffId Id { get; set; }
    public MecanographicNumber MecanographicNumber { get; set; }
    public ShortName ShortName { get; set; }
    public Email Email { get; set; }
    public Phone Phone { get; set; }
    public List<Qualification> Qualifications { get; set; }
    public StaffStatus Status { get; set; }

    public OrganizationId OrganizationId { get; set; }
    public Organization Organization { get; set; }

    protected Staff() { }

    public Staff(
        MecanographicNumber mecanographicNumber,
        ShortName shortName,
        Email email,
        Phone phone,
        List<Qualification> qualifications,
        OrganizationId organizationId,
        StaffStatus? status = null)
    {
        MecanographicNumber = mecanographicNumber ?? throw new ArgumentNullException(nameof(mecanographicNumber));
        ShortName = shortName ?? throw new ArgumentNullException(nameof(shortName));
        Email = email ?? throw new ArgumentNullException(nameof(email));
        Phone = phone ?? throw new ArgumentNullException(nameof(phone));
        Qualifications = qualifications ?? new List<Qualification>();
        OrganizationId = organizationId ?? throw new ArgumentNullException(nameof(organizationId));
        Status = status ?? StaffStatus.Available;
    }

    public Staff(
        StaffId id,
        MecanographicNumber mecanographicNumber,
        ShortName shortName,
        Email email,
        Phone phone,
        List<Qualification> qualifications,
        OrganizationId organizationId,
        StaffStatus? status = null)
    {
        Id = id;
        MecanographicNumber = mecanographicNumber ?? throw new ArgumentNullException(nameof(mecanographicNumber));
        ShortName = shortName ?? throw new ArgumentNullException(nameof(shortName));
        Email = email ?? throw new ArgumentNullException(nameof(email));
        Phone = phone ?? throw new ArgumentNullException(nameof(phone));
        Qualifications = qualifications ?? new List<Qualification>();
        OrganizationId = organizationId ?? throw new ArgumentNullException(nameof(organizationId));
        Status = status ?? StaffStatus.Available;
    }

    public void UpdateDetails(ShortName shortName, Email email, Phone phone, List<Qualification> qualifications)
    {
        ShortName = shortName ?? ShortName;
        Email = email ?? Email;
        Phone = phone ?? Phone;
        Qualifications = qualifications ?? Qualifications;
    }

    public void Deactivate()
    {
        Status = StaffStatus.Unavailable;
    }

    public void Reactivate()
    {
        Status = StaffStatus.Available;
    }
}
