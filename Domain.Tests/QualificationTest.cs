﻿namespace Domain.Tests;

using Domain.Model.Qualification;

public class QualificationTest
{
    [Fact]
    public void WhenPassingCorrectData_ThenQualificationIsInstantiated()
    {
        // Arrange
        var id = new QualificationId(1);
        var code = new QualificationCode("STS-CRANE-OP");
        var name = new QualificationName("STS Crane Operator");
        var description = new QualificationDescription("Operador de grua STS");

        // Act
        var qualification = new Qualification(id, code, name, description);

        // Assert
        Assert.NotNull(qualification);
        Assert.Equal("STS-CRANE-OP", qualification.Code.Code);
        Assert.Equal("STS Crane Operator", qualification.Name.Name);
        Assert.Equal("Operador de grua STS", qualification.Description.Description);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   \r\n \t ")]
    [InlineData(null)]
    public void WhenPassingInvalidCode_ThenThrowsException(string code)
    {
        Assert.Throws<ArgumentException>(() => new QualificationCode(code!));
    }

    [Theory]
    [InlineData("")]
    [InlineData("   \r\n \t ")]
    [InlineData(null)]
    public void WhenPassingInvalidName_ThenThrowsException(string name)
    {
        Assert.Throws<ArgumentException>(() => new QualificationName(name!));
    }

    [Fact]
    public void WhenUpdatingNameAndDescription_ShouldApplyChanges()
    {
        // Arrange
        var qualification = new Qualification(
            new QualificationId(1),
            new QualificationCode("TRUCK-DRV"),
            new QualificationName("Truck Driver"),
            new QualificationDescription("Drivers required")
        );

        // Act
        qualification.UpdateName(new QualificationName("Truck Driver Level 2"));
        qualification.UpdateDescription(new QualificationDescription("Updated desc"));

        // Assert
        Assert.Equal("Truck Driver Level 2", qualification.Name.Name);
        Assert.Equal("Updated desc", qualification.Description.Description);
    }
}

