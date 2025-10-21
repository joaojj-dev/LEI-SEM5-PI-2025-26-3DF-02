/*
using Domain.Model.Representative;

namespace Domain.Tests;

using Domain.Model;
using Domain.Model.Staff;
using Domain.Model.Organization;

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
        var qualifications = new List<Qualification> 
        { 
            new Qualification("Crane Operator"),
            new Qualification("Safety Training")
        };

        // Act
        var staff = new Staff(
            new StaffId(id),
            new MecanographicNumber(mecanographicNumber),
            new ShortName(shortName),
            new Email(email),
            new Phone(phone),
            qualifications,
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
        Assert.Equal(2, staff.Qualifications.Count);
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

    [Theory]
    [InlineData("")]
    [InlineData("       \r\n \t ")]
    [InlineData(null)]
    public void WhenPassingInvalidQualification_ThenThrowsException(string qualification)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new Qualification(qualification)
        );
    }

    [Fact]
    public void WhenCreatingStaffWithDefaultStatus_ShouldBeAvailable()
    {
        // Act
        var staff = new Staff(
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            new List<Qualification> { new Qualification("Operator") },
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
        var qualifications = new List<Qualification> 
        { 
            new Qualification("Crane Operator") 
        };

        var staff = new Staff(
            new StaffId(1),
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao.silva@example.com"),
            new Phone("+351912345678"),
            qualifications,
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
        Assert.Single(qualifications);
    }

    [Fact]
    public void WhenCreatingUnavailableStaff_StatusShouldBeUnavailable()
    {
        // Act
        var staff = new Staff(
            new StaffId(1),
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            new List<Qualification>(),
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
        var staff = new Staff(
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            new List<Qualification>(),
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
        var staff = new Staff(
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            new List<Qualification>(),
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
        var staff = new Staff(
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            new List<Qualification> { new Qualification("Old Qualification") },
            new OrganizationId(1)
        );

        var newShortName = new ShortName("João Pedro Silva");
        var newEmail = new Email("joao.pedro@example.com");
        var newPhone = new Phone("+351987654321");
        var newQualifications = new List<Qualification> 
        { 
            new Qualification("New Qualification 1"),
            new Qualification("New Qualification 2")
        };

        // Act
        staff.UpdateDetails(newShortName, newEmail, newPhone, newQualifications);

        // Assert
        Assert.Equal("João Pedro Silva", staff.ShortName.Value);
        Assert.Equal("joao.pedro@example.com", staff.Email.Value);
        Assert.Equal("+351987654321", staff.Phone.Value);
        Assert.Equal(2, staff.Qualifications.Count);
        Assert.Contains(staff.Qualifications, q => q.QualificationName == "New Qualification 1");
        Assert.Contains(staff.Qualifications, q => q.QualificationName == "New Qualification 2");
    }

    [Fact]
    public void WhenCreatingStaffWithEmptyQualifications_ShouldAccept()
    {
        // Act
        var staff = new Staff(
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            new List<Qualification>(),
            new OrganizationId(1)
        );

        // Assert
        Assert.NotNull(staff);
        Assert.Empty(staff.Qualifications);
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
    public void WhenComparingQualifications_ShouldBeEqual()
    {
        // Arrange
        var qual1 = new Qualification("Crane Operator");
        var qual2 = new Qualification("Crane Operator");

        // Act & Assert
        Assert.Equal(qual1, qual2);
        Assert.True(qual1.Equals(qual2));
        Assert.Equal(qual1.GetHashCode(), qual2.GetHashCode());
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
    public void WhenConvertingQualificationToString_ShouldReturnValue()
    {
        // Arrange
        var qualification = new Qualification("Crane Operator");

        // Act
        var result = qualification.ToString();

        // Assert
        Assert.Equal("Crane Operator", result);
    }

    [Fact]
    public void WhenCreatingStaffWithMultipleQualifications_ShouldStoreAll()
    {
        // Arrange
        var qualifications = new List<Qualification>
        {
            new Qualification("Crane Operator"),
            new Qualification("Forklift Driver"),
            new Qualification("Safety Officer"),
            new Qualification("First Aid")
        };

        // Act
        var staff = new Staff(
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            qualifications,
            new OrganizationId(1)
        );

        // Assert
        Assert.Equal(4, staff.Qualifications.Count);
        Assert.Contains(staff.Qualifications, q => q.QualificationName == "Crane Operator");
        Assert.Contains(staff.Qualifications, q => q.QualificationName == "Forklift Driver");
        Assert.Contains(staff.Qualifications, q => q.QualificationName == "Safety Officer");
        Assert.Contains(staff.Qualifications, q => q.QualificationName == "First Aid");
    }

    [Fact]
    public void WhenCreatingStaffWithNullQualifications_ShouldInitializeEmptyList()
    {
        // Act
        var staff = new Staff(
            new MecanographicNumber("EMP001"),
            new ShortName("João Silva"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            null,
            new OrganizationId(1)
        );

        // Assert
        Assert.NotNull(staff.Qualifications);
        Assert.Empty(staff.Qualifications);
    }
}*/
