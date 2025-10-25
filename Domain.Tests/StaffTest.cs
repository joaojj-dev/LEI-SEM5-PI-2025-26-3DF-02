using Domain.Model.Representative;

namespace Domain.Tests;

using Domain.Model;
using Domain.Model.Staff;
using Domain.Model.Organization;
using Domain.Model.Qualification;

public class StaffTest
{
    [Theory]
    [InlineData(1, "EMP001", "João Silva", "joao.silva@example.com", "+351912345678", 1, StaffStatus.Available)]
    [InlineData(2, "EMP002", "Maria Santos", "maria.santos@example.es", "+34600123456", 2, StaffStatus.Available)]
    [InlineData(3, "EMP003", "John Doe", "john.doe@example.com", "+1-555-0123", 3, StaffStatus.Unavailable)]
    public void WhenPassingCorrectData_ThenStaffIsInstantiated(
        long id,
        string mecanographicNumber,
        string shortName,
        string email,
        string phone,
        long organizationId,
        StaffStatus status)
    {
        // Arrange
        var qualificationIds = new List<QualificationId> 
        { 
            new QualificationId(1),
            new QualificationId(2)
        };

        var operationalWindow = new OperationalWindow(
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot>()),
            new DailySchedule(new List<TimeSlot>())
        );

        // Act
        var staff = new Staff(
            new StaffId(id),
            new MecanographicNumber(mecanographicNumber),
            new ShortName(shortName),
            new Email(email),
            new Phone(phone),
            qualificationIds,
            operationalWindow,
            new OrganizationId(organizationId),
            status
        );

        // Assert
        Assert.NotNull(staff);
        Assert.Equal(id, staff.Id.Value);
        Assert.Equal(mecanographicNumber, staff.MecanographicNumber.Number);
        Assert.Equal(shortName, staff.ShortName.Value);
        Assert.Equal(email, staff.Email.Value);
        Assert.Equal(phone, staff.Phone.Value);
        Assert.Equal(organizationId, staff.OrganizationId.Value);
        Assert.Equal(status, staff.Status);
        Assert.Equal(2, staff.QualificationIds.Count);
    }

    [Theory]
    [InlineData("")]
    [InlineData("     ")]
    [InlineData(null)]
    public void WhenPassingInvalidMecanographicNumber_ThenThrowsException(string mecanographicNumber)
    {
        Assert.Throws<ArgumentException>(() => new MecanographicNumber(mecanographicNumber));
    }

    [Theory]
    [InlineData("")]
    [InlineData("     ")]
    [InlineData(null)]
    public void WhenPassingInvalidShortName_ThenThrowsException(string shortName)
    {
        Assert.Throws<ArgumentException>(() => new ShortName(shortName));
    }

    [Fact]
    public void WhenPassingShortNameTooLong_ThenThrowsException()
    {
        var longName = new string('A', 101);
        Assert.Throws<ArgumentException>(() => new ShortName(longName));
    }

    [Theory]
    [InlineData("invalidemail")]
    [InlineData("missing@domain")]
    [InlineData("@nodomain.com")]
    [InlineData("noatsign.com")]
    [InlineData("with space@email.com")]
    public void WhenPassingInvalidEmailFormat_ThenThrowsException(string email)
    {
        Assert.Throws<ArgumentException>(() => new Email(email));
    }

    [Theory]
    [InlineData("+351912345678")]
    [InlineData("912345678")]
    [InlineData("+44 7700 900123")]
    public void WhenPassingValidPhones_ThenCreatesSuccessfully(string phone)
    {
        var p = new Phone(phone);
        Assert.Equal(phone, p.Value);
    }

    [Theory]
    [InlineData("")]
    [InlineData(null)]
    [InlineData("ABC-123")]
    [InlineData("(351)912345678")]
    public void WhenPassingInvalidPhones_ThenThrowsException(string phone)
    {
        Assert.Throws<ArgumentException>(() => new Phone(phone));
    }

    [Fact]
    public void WhenCreatingStaffWithDefaultStatus_ShouldBeAvailable()
    {
        var op = new OperationalWindow(
            new DailySchedule(new List<TimeSlot> { new TimeSlot("09:00", "18:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("09:00", "18:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("09:00", "18:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("09:00", "18:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("09:00", "18:00") }),
            new DailySchedule(new List<TimeSlot>()),
            new DailySchedule(new List<TimeSlot>())
        );

        var staff = new Staff(
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            new List<QualificationId> { new QualificationId(1) },
            op,
            new OrganizationId(1)
        );

        Assert.Equal(StaffStatus.Available, staff.Status);
    }

    [Fact]
    public void WhenDeactivatingStaff_StatusShouldBeUnavailable()
    {
        var staff = CreateDefaultStaff();
        staff.Deactivate();
        Assert.Equal(StaffStatus.Unavailable, staff.Status);
    }

    [Fact]
    public void WhenReactivatingStaff_StatusShouldBeAvailable()
    {
        var staff = CreateDefaultStaff();
        staff.Deactivate();
        staff.Reactivate();
        Assert.Equal(StaffStatus.Available, staff.Status);
    }

    [Fact]
    public void WhenUpdatingStaffDetails_ShouldUpdateAllFieldsCorrectly()
    {
        var staff = CreateDefaultStaff();

        var newShortName = new ShortName("João Pedro");
        var newEmail = new Email("joao.pedro@example.com");
        var newPhone = new Phone("+351999888777");
        var newQuals = new List<QualificationId> { new QualificationId(2), new QualificationId(3) };

        var newOp = new OperationalWindow(
            new DailySchedule(new List<TimeSlot> { new TimeSlot("10:00", "19:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("10:00", "19:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("10:00", "19:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("10:00", "19:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("10:00", "19:00") }),
            new DailySchedule(new List<TimeSlot>()),
            new DailySchedule(new List<TimeSlot>())
        );

        staff.UpdateDetails(newShortName, newEmail, newPhone, newQuals, newOp);

        Assert.Equal("João Pedro", staff.ShortName.Value);
        Assert.Equal("joao.pedro@example.com", staff.Email.Value);
        Assert.Equal("+351999888777", staff.Phone.Value);
        Assert.Equal(2, staff.QualificationIds.Count);
        Assert.Contains(staff.QualificationIds, q => q.Value == 2);
        Assert.Contains(staff.QualificationIds, q => q.Value == 3);
    }

    [Fact]
    public void WhenComparingMecanographicNumbers_ShouldBeEqual()
    {
        var m1 = new MecanographicNumber("EMP001");
        var m2 = new MecanographicNumber("EMP001");

        Assert.Equal(m1, m2);
        Assert.Equal(m1.GetHashCode(), m2.GetHashCode());
    }

    [Fact]
    public void WhenComparingShortNames_ShouldBeEqual()
    {
        var n1 = new ShortName("João");
        var n2 = new ShortName("João");
        Assert.Equal(n1, n2);
        Assert.Equal(n1.GetHashCode(), n2.GetHashCode());
    }

    [Fact]
    public void WhenConvertingToString_ShouldReturnValue()
    {
        var mec = new MecanographicNumber("EMP001");
        var shortName = new ShortName("João Silva");
        Assert.Equal("EMP001", mec.ToString());
        Assert.Equal("João Silva", shortName.ToString());
    }

    private Staff CreateDefaultStaff()
    {
        var op = new OperationalWindow(
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot>()),
            new DailySchedule(new List<TimeSlot>())
        );

        return new Staff(
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            new List<QualificationId>(),
            op,
            new OrganizationId(1)
        );
    }
}
