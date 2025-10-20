using Domain.Model;

namespace Domain.Tests;

using Domain.Model.Representative;
using Domain.Model.Organization;

public class RepresentativeTest
{
    [Theory]
    [InlineData(1, "João Silva", "123456789", "Portuguese", "joao.silva@example.com", "+351912345678", 1, true)]
    [InlineData(2, "Maria Santos", "987654321", "Spanish", "maria.santos@example.es", "+34600123456", 2, true)]
    [InlineData(3, "John Doe", "111222333", "American", "john.doe@example.com", "+1-555-0123", 3, false)]
    public void WhenPassingCorrectData_ThenRepresentativeIsInstantiated(
        long id,
        string name,
        string citizenId,
        string nationality,
        string email,
        string phone,
        long organizationId,
        bool isActive)
    {
        // Act
        var representative = new Representative(
            new RepresentativeId(id),
            new Name(name),
            new CitizenId(citizenId),
            new Nationality(nationality),
            new Email(email),
            new Phone(phone),
            new OrganizationId(organizationId),
            new State(isActive)
        );

        // Assert
        Assert.NotNull(representative);
        Assert.Equal(name, representative.Name.Value);
        Assert.Equal(citizenId, representative.CitizenId.Value);
        Assert.Equal(nationality, representative.Nationality.Value);
        Assert.Equal(email, representative.Email.Value);
        Assert.Equal(phone, representative.Phone.Value);
        Assert.Equal(organizationId, representative.OrganizationId.Value);
        Assert.Equal(isActive, representative.State.Value);
    }

    [Theory]
    [InlineData("")]
    [InlineData("       \r\n \t ")]
    [InlineData(null)]
    public void WhenPassingInvalidName_ThenThrowsException(string name)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new Name(name)
        );
    }

    [Fact]
    public void WhenPassingNameTooLong_ThenThrowsException()
    {
        // Arrange
        var longName = new string('A', 201); // 201 caracteres

        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new Name(longName)
        );
    }

    [Theory]
    [InlineData("")]
    [InlineData("       \r\n \t ")]
    [InlineData(null)]
    public void WhenPassingInvalidCitizenId_ThenThrowsException(string citizenId)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new CitizenId(citizenId)
        );
    }

    [Fact]
    public void WhenPassingCitizenIdTooLong_ThenThrowsException()
    {
        // Arrange
        var longCitizenId = new string('1', 51); // 51 caracteres

        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new CitizenId(longCitizenId)
        );
    }

    [Theory]
    [InlineData("")]
    [InlineData("       \r\n \t ")]
    [InlineData(null)]
    public void WhenPassingInvalidNationality_ThenThrowsException(string nationality)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new Nationality(nationality)
        );
    }

    [Fact]
    public void WhenPassingNationalityTooLong_ThenThrowsException()
    {
        // Arrange
        var longNationality = new string('A', 101); // 101 caracteres

        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new Nationality(longNationality)
        );
    }

    [Theory]
    [InlineData("")]
    [InlineData("       \r\n \t ")]
    [InlineData(null)]
    public void WhenPassingInvalidEmail_ThenThrowsException(string email)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new Email(email)
        );
    }

    [Theory]
    [InlineData("invalid-email")]
    [InlineData("missing@domain")]
    [InlineData("@nodomain.com")]
    [InlineData("noatsign.com")]
    [InlineData("spaces in@email.com")]
    public void WhenPassingInvalidEmailFormat_ThenThrowsException(string email)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new Email(email)
        );
    }

    [Fact]
    public void WhenPassingEmailTooLong_ThenThrowsException()
    {
        // Arrange
        var longEmail = new string('a', 191) + "@email.com"; // 191 + 10 = 201 caracteres

        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new Email(longEmail)
        );
    }

    [Theory]
    [InlineData("")]
    [InlineData("       \r\n \t ")]
    [InlineData(null)]
    public void WhenPassingInvalidPhone_ThenThrowsException(string phone)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new Phone(phone)
        );
    }

    [Theory]
    [InlineData("123-ABC-456")]
    [InlineData("phone#123")]
    [InlineData("(555) 123-4567")]
    public void WhenPassingInvalidPhoneFormat_ThenThrowsException(string phone)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new Phone(phone)
        );
    }

    [Fact]
    public void WhenPassingPhoneTooLong_ThenThrowsException()
    {
        // Arrange
        var longPhone = new string('1', 51); // 51 caracteres

        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new Phone(longPhone)
        );
    }

    [Theory]
    [InlineData("+351912345678")]
    [InlineData("+1-555-0123")]
    [InlineData("912345678")]
    [InlineData("+34 600 123 456")]
    public void WhenPassingValidPhoneFormats_ThenPhoneIsCreated(string phone)
    {
        // Act
        var phoneObj = new Phone(phone);

        // Assert
        Assert.NotNull(phoneObj);
        Assert.Equal(phone, phoneObj.Value);
    }

    [Fact]
    public void WhenCreatingRepresentativeWithDefaultState_ShouldBeActive()
    {
        // Act
        var representative = new Representative(
            new RepresentativeId(1),
            new Name("João Silva"),
            new CitizenId("123456789"),
            new Nationality("Portuguese"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            new OrganizationId(1)
            // State não especificado, deve ser true por padrão
        );

        // Assert
        Assert.True(representative.State.Value);
    }

    [Fact]
    public void WhenCreatingRepresentative_ShouldGetAllAttributes()
    {
        // Arrange
        var representative = new Representative(
            new RepresentativeId(1),
            new Name("João Silva"),
            new CitizenId("123456789"),
            new Nationality("Portuguese"),
            new Email("joao.silva@example.com"),
            new Phone("+351912345678"),
            new OrganizationId(1),
            new State(true)
        );

        // Act & Assert
        Assert.Equal(1, representative.Id.Value);
        Assert.Equal("João Silva", representative.Name.Value);
        Assert.Equal("123456789", representative.CitizenId.Value);
        Assert.Equal("Portuguese", representative.Nationality.Value);
        Assert.Equal("joao.silva@example.com", representative.Email.Value);
        Assert.Equal("+351912345678", representative.Phone.Value);
        Assert.Equal(1, representative.OrganizationId.Value);
        Assert.True(representative.State.Value);
    }

    [Fact]
    public void WhenCreatingInactiveRepresentative_StateShouldBeFalse()
    {
        // Act
        var representative = new Representative(
            new RepresentativeId(1),
            new Name("João Silva"),
            new CitizenId("123456789"),
            new Nationality("Portuguese"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            new OrganizationId(1),
            new State(false)
        );

        // Assert
        Assert.False(representative.State.Value);
    }

    [Fact]
    public void WhenUsingStateHelpers_ShouldCreateCorrectStates()
    {
        // Act
        var activeState = State.Active();
        var inactiveState = State.Inactive();

        // Assert
        Assert.True(activeState.Value);
        Assert.False(inactiveState.Value);
    }

    [Fact]
    public void WhenComparingNames_ShouldBeEqual()
    {
        // Arrange
        var name1 = new Name("João Silva");
        var name2 = new Name("João Silva");

        // Act & Assert
        Assert.Equal(name1, name2);
        Assert.True(name1.Equals(name2));
        Assert.Equal(name1.GetHashCode(), name2.GetHashCode());
    }

    [Fact]
    public void WhenComparingEmails_ShouldBeEqual()
    {
        // Arrange
        var email1 = new Email("test@example.com");
        var email2 = new Email("test@example.com");

        // Act & Assert
        Assert.Equal(email1, email2);
        Assert.True(email1.Equals(email2));
        Assert.Equal(email1.GetHashCode(), email2.GetHashCode());
    }

    [Fact]
    public void WhenConvertingNameToString_ShouldReturnValue()
    {
        // Arrange
        var name = new Name("João Silva");

        // Act
        var result = name.ToString();

        // Assert
        Assert.Equal("João Silva", result);
    }

    [Fact]
    public void WhenConvertingEmailToString_ShouldReturnValue()
    {
        // Arrange
        var email = new Email("test@example.com");

        // Act
        var result = email.ToString();

        // Assert
        Assert.Equal("test@example.com", result);
    }
}
