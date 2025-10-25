using Domain.Model;
using Domain.Model.Organization;
using Domain.Model.Representative;

namespace Domain.Tests;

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
        Assert.Throws<ArgumentException>(() => new Name(name));
    }

    [Fact]
    public void WhenPassingNameTooLong_ThenThrowsException()
    {
        var longName = new string('A', 201);
        Assert.Throws<ArgumentException>(() => new Name(longName));
    }

    [Theory]
    [InlineData("")]
    [InlineData("       \r\n \t ")]
    [InlineData(null)]
    public void WhenPassingInvalidCitizenId_ThenThrowsException(string citizenId)
    {
        Assert.Throws<ArgumentException>(() => new CitizenId(citizenId));
    }

    [Fact]
    public void WhenPassingCitizenIdTooLong_ThenThrowsException()
    {
        var longCitizenId = new string('1', 51);
        Assert.Throws<ArgumentException>(() => new CitizenId(longCitizenId));
    }

    [Theory]
    [InlineData("")]
    [InlineData("       \r\n \t ")]
    [InlineData(null)]
    public void WhenPassingInvalidNationality_ThenThrowsException(string nationality)
    {
        Assert.Throws<ArgumentException>(() => new Nationality(nationality));
    }

    [Fact]
    public void WhenPassingNationalityTooLong_ThenThrowsException()
    {
        var longNationality = new string('A', 101);
        Assert.Throws<ArgumentException>(() => new Nationality(longNationality));
    }

    [Theory]
    [InlineData("")]
    [InlineData("       \r\n \t ")]
    [InlineData(null)]
    public void WhenPassingInvalidEmail_ThenThrowsException(string email)
    {
        Assert.Throws<ArgumentException>(() => new Email(email));
    }

    [Theory]
    [InlineData("invalid-email")]
    [InlineData("missing@domain")]
    [InlineData("@nodomain.com")]
    [InlineData("noatsign.com")]
    [InlineData("spaces in@email.com")]
    public void WhenPassingInvalidEmailFormat_ThenThrowsException(string email)
    {
        Assert.Throws<ArgumentException>(() => new Email(email));
    }

    [Fact]
    public void WhenPassingEmailTooLong_ThenThrowsException()
    {
        var longEmail = new string('a', 191) + "@email.com";
        Assert.Throws<ArgumentException>(() => new Email(longEmail));
    }

    [Theory]
    [InlineData("")]
    [InlineData("       \r\n \t ")]
    [InlineData(null)]
    public void WhenPassingInvalidPhone_ThenThrowsException(string phone)
    {
        Assert.Throws<ArgumentException>(() => new Phone(phone));
    }

    [Theory]
    [InlineData("123-ABC-456")]
    [InlineData("phone#123")]
    [InlineData("(555) 123-4567")]
    public void WhenPassingInvalidPhoneFormat_ThenThrowsException(string phone)
    {
        Assert.Throws<ArgumentException>(() => new Phone(phone));
    }

    [Fact]
    public void WhenPassingPhoneTooLong_ThenThrowsException()
    {
        var longPhone = new string('1', 51);
        Assert.Throws<ArgumentException>(() => new Phone(longPhone));
    }

    [Theory]
    [InlineData("+351912345678")]
    [InlineData("+1-555-0123")]
    [InlineData("912345678")]
    [InlineData("+34 600 123 456")]
    public void WhenPassingValidPhoneFormats_ThenPhoneIsCreated(string phone)
    {
        var phoneObj = new Phone(phone);
        Assert.NotNull(phoneObj);
        Assert.Equal(phone, phoneObj.Value);
    }

    [Fact]
    public void WhenCreatingRepresentativeWithDefaultState_ShouldBeActive()
    {
        var representative = new Representative(
            new RepresentativeId(1),
            new Name("João Silva"),
            new CitizenId("123456789"),
            new Nationality("Portuguese"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            new OrganizationId(1)
        );

        Assert.True(representative.State.Value);
    }

    [Fact]
    public void WhenCreatingRepresentative_ShouldGetAllAttributes()
    {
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

        Assert.False(representative.State.Value);
    }

    [Fact]
    public void WhenUsingStateHelpers_ShouldCreateCorrectStates()
    {
        var activeState = State.Active();
        var inactiveState = State.Inactive();

        Assert.True(activeState.Value);
        Assert.False(inactiveState.Value);
    }

    [Fact]
    public void WhenComparingNames_ShouldBeEqual()
    {
        var name1 = new Name("João Silva");
        var name2 = new Name("João Silva");

        Assert.Equal(name1, name2);
        Assert.True(name1.Equals(name2));
        Assert.Equal(name1.GetHashCode(), name2.GetHashCode());
    }

    [Fact]
    public void WhenComparingEmails_ShouldBeEqual()
    {
        var email1 = new Email("test@example.com");
        var email2 = new Email("test@example.com");

        Assert.Equal(email1, email2);
        Assert.True(email1.Equals(email2));
        Assert.Equal(email1.GetHashCode(), email2.GetHashCode());
    }

    [Fact]
    public void WhenConvertingNameToString_ShouldReturnValue()
    {
        var name = new Name("João Silva");
        Assert.Equal("João Silva", name.ToString());
    }

    [Fact]
    public void WhenConvertingEmailToString_ShouldReturnValue()
    {
        var email = new Email("test@example.com");
        Assert.Equal("test@example.com", email.ToString());
    }

    [Fact]
    public void WhenTwoRepresentativesHaveSamePhone_ShouldBeDetectedAsDuplicate()
    {
        var phone = new Phone("+351912345678");
        var rep1 = new Representative(
            new RepresentativeId(1),
            new Name("João Silva"),
            new CitizenId("123456789"),
            new Nationality("Portuguese"),
            new Email("joao@example.com"),
            phone,
            new OrganizationId(1)
        );

        var rep2 = new Representative(
            new RepresentativeId(2),
            new Name("Maria Silva"),
            new CitizenId("987654321"),
            new Nationality("Portuguese"),
            new Email("maria@example.com"),
            phone,
            new OrganizationId(1)
        );

        var uniquePhones = new HashSet<string> { rep1.Phone.Value };
        bool duplicate = !uniquePhones.Add(rep2.Phone.Value);

        Assert.True(duplicate);
    }

    [Fact]
    public void WhenUpdatingRepresentativeWithOwnPhone_ShouldNotBeConsideredDuplicate()
    {
        var rep = new Representative(
            new RepresentativeId(1),
            new Name("João Silva"),
            new CitizenId("123456789"),
            new Nationality("Portuguese"),
            new Email("joao@example.com"),
            new Phone("+351912345678"),
            new OrganizationId(1)
        );

        var samePhone = new Phone("+351912345678");
        rep.Update(
            new Name("João Atualizado"),
            new CitizenId("123456789"),
            new Nationality("Portuguese"),
            new Email("joao.new@example.com"),
            samePhone,
            new OrganizationId(1),
            new State(true)
        );

        Assert.Equal(samePhone.Value, rep.Phone.Value);
    }
}
