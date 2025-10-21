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
    [InlineData("       \r\n \t ")]
    [InlineData(null)]
    public void WhenPassingInvalidMecanographicNumber_ThenThrowsException(string mecanographicNumber)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new MecanographicNumber(mecanographicNumber)
        );
    }

    [Theory]
    [InlineData("")]
    [InlineData("       \r\n \t ")]
    [InlineData(null)]
    public void WhenPassingInvalidShortName_ThenThrowsException(string shortName)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new ShortName(shortName)
        );
    }

    [Fact]
    public void WhenPassingShortNameTooLong_ThenThrowsException()
    {
        // Arrange
        var longShortName = new string('A', 101); // 101 caracteres

        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new ShortName(longShortName)
        );
    }

    [Fact]
    public void WhenCreatingStaffWithDefaultStatus_ShouldBeAvailable()
    {
        // Arrange
        var operationalWindow = new OperationalWindow(
            new DailySchedule(new List<TimeSlot> { new TimeSlot("09:00", "18:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("09:00", "18:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("09:00", "18:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("09:00", "18:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("09:00", "18:00") }),
            new DailySchedule(new List<TimeSlot>()),
            new DailySchedule(new List<TimeSlot>())
        );

        // Act
        var staff = new Staff(
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            new List<QualificationId> { new QualificationId(1) },
            operationalWindow,
            new OrganizationId(1)
            // Status não especificado, deve ser Available por padrão
        );

        // Assert
        Assert.Equal(StaffStatus.Available, staff.Status);
    }

    [Fact]
    public void WhenCreatingStaff_ShouldGetAllAttributes()
    {
        // Arrange
        var qualificationIds = new List<QualificationId> 
        { 
            new QualificationId(1) 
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

        var staff = new Staff(
            new StaffId(1),
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao.silva@example.com"),
            new Phone("+351912345678"),
            qualificationIds,
            operationalWindow,
            new OrganizationId(1),
            StaffStatus.Available
        );

        // Act & Assert
        Assert.Equal(1, staff.Id.Value);
        Assert.Equal("EMP001", staff.MecanographicNumber.Number);
        Assert.Equal("João Silva", staff.ShortName.Value);
        Assert.Equal("joao.silva@example.com", staff.Email.Value);
        Assert.Equal("+351912345678", staff.Phone.Value);
        Assert.Equal(1, staff.OrganizationId.Value);
        Assert.Equal(StaffStatus.Available, staff.Status);
        Assert.Single(staff.QualificationIds);
    }

    [Fact]
    public void WhenCreatingUnavailableStaff_StatusShouldBeUnavailable()
    {
        // Arrange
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
            new StaffId(1),
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            new List<QualificationId>(),
            operationalWindow,
            new OrganizationId(1),
            StaffStatus.Unavailable
        );

        // Assert
        Assert.Equal(StaffStatus.Unavailable, staff.Status);
    }

    [Fact]
    public void WhenDeactivatingStaff_StatusShouldBeUnavailable()
    {
        // Arrange
        var operationalWindow = new OperationalWindow(
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot>()),
            new DailySchedule(new List<TimeSlot>())
        );

        var staff = new Staff(
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            new List<QualificationId>(),
            operationalWindow,
            new OrganizationId(1),
            StaffStatus.Available
        );

        // Act
        staff.Deactivate();

        // Assert
        Assert.Equal(StaffStatus.Unavailable, staff.Status);
    }

    [Fact]
    public void WhenReactivatingStaff_StatusShouldBeAvailable()
    {
        // Arrange
        var operationalWindow = new OperationalWindow(
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot>()),
            new DailySchedule(new List<TimeSlot>())
        );

        var staff = new Staff(
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            new List<QualificationId>(),
            operationalWindow,
            new OrganizationId(1),
            StaffStatus.Unavailable
        );

        // Act
        staff.Reactivate();

        // Assert
        Assert.Equal(StaffStatus.Available, staff.Status);
    }

    [Fact]
    public void WhenUpdatingStaffDetails_ShouldUpdateCorrectly()
    {
        // Arrange
        var operationalWindow = new OperationalWindow(
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot>()),
            new DailySchedule(new List<TimeSlot>())
        );

        var staff = new Staff(
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            new List<QualificationId> { new QualificationId(1) },
            operationalWindow,
            new OrganizationId(1)
        );

        var newShortName = new ShortName("João Pedro Silva");
        var newEmail = new Email("joao.pedro@example.com");
        var newPhone = new Phone("+351987654321");
        var newQualificationIds = new List<QualificationId> 
        { 
            new QualificationId(2),
            new QualificationId(3)
        };
        var newOperationalWindow = new OperationalWindow(
            new DailySchedule(new List<TimeSlot> { new TimeSlot("09:00", "18:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("09:00", "18:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("09:00", "18:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("09:00", "18:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("09:00", "18:00") }),
            new DailySchedule(new List<TimeSlot>()),
            new DailySchedule(new List<TimeSlot>())
        );

        // Act
        staff.UpdateDetails(newShortName, newEmail, newPhone, newQualificationIds, newOperationalWindow);

        // Assert
        Assert.Equal("João Pedro Silva", staff.ShortName.Value);
        Assert.Equal("joao.pedro@example.com", staff.Email.Value);
        Assert.Equal("+351987654321", staff.Phone.Value);
        Assert.Equal(2, staff.QualificationIds.Count);
        Assert.Contains(staff.QualificationIds, q => q.Value == 2);
        Assert.Contains(staff.QualificationIds, q => q.Value == 3);
    }

    [Fact]
    public void WhenCreatingStaffWithEmptyQualifications_ShouldAccept()
    {
        // Arrange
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
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            new List<QualificationId>(),
            operationalWindow,
            new OrganizationId(1)
        );

        // Assert
        Assert.NotNull(staff);
        Assert.Empty(staff.QualificationIds);
    }

    [Fact]
    public void WhenComparingMecanographicNumbers_ShouldBeEqual()
    {
        // Arrange
        var mecNum1 = new MecanographicNumber("EMP001");
        var mecNum2 = new MecanographicNumber("EMP001");

        // Act & Assert
        Assert.Equal(mecNum1, mecNum2);
        Assert.True(mecNum1.Equals(mecNum2));
        Assert.Equal(mecNum1.GetHashCode(), mecNum2.GetHashCode());
    }

    [Fact]
    public void WhenComparingShortNames_ShouldBeEqual()
    {
        // Arrange
        var name1 = new ShortName("João Silva");
        var name2 = new ShortName("João Silva");

        // Act & Assert
        Assert.Equal(name1, name2);
        Assert.True(name1.Equals(name2));
        Assert.Equal(name1.GetHashCode(), name2.GetHashCode());
    }


    [Fact]
    public void WhenConvertingMecanographicNumberToString_ShouldReturnValue()
    {
        // Arrange
        var mecNum = new MecanographicNumber("EMP001");

        // Act
        var result = mecNum.ToString();

        // Assert
        Assert.Equal("EMP001", result);
    }

    [Fact]
    public void WhenConvertingShortNameToString_ShouldReturnValue()
    {
        // Arrange
        var shortName = new ShortName("João Silva");

        // Act
        var result = shortName.ToString();

        // Assert
        Assert.Equal("João Silva", result);
    }

    [Fact]
    public void WhenCreatingStaffWithMultipleQualifications_ShouldStoreAll()
    {
        // Arrange
        var operationalWindow = new OperationalWindow(
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot> { new TimeSlot("08:00", "17:00") }),
            new DailySchedule(new List<TimeSlot>()),
            new DailySchedule(new List<TimeSlot>())
        );

        var qualificationIds = new List<QualificationId>
        {
            new QualificationId(1),
            new QualificationId(2),
            new QualificationId(3),
            new QualificationId(4)
        };

        // Act
        var staff = new Staff(
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            qualificationIds,
            operationalWindow,
            new OrganizationId(1)
        );

        // Assert
        Assert.Equal(4, staff.QualificationIds.Count);
        Assert.Contains(staff.QualificationIds, q => q.Value == 1);
        Assert.Contains(staff.QualificationIds, q => q.Value == 2);
        Assert.Contains(staff.QualificationIds, q => q.Value == 3);
        Assert.Contains(staff.QualificationIds, q => q.Value == 4);
    }

    [Fact]
    public void WhenCreatingStaffWithNullQualifications_ShouldInitializeEmptyList()
    {
        // Arrange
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
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            null,
            operationalWindow,
            new OrganizationId(1)
        );

        // Assert
        Assert.NotNull(staff.QualificationIds);
        Assert.Empty(staff.QualificationIds);
    }
}
