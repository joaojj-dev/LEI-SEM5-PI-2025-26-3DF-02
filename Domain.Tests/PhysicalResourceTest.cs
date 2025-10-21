namespace Domain.Tests;

using Domain.Model.PhysicalResource;
using Domain.Model.Qualification;

public class PhysicalResourceTest
{
    [Theory]
    [InlineData(1, "CRANE-001", "Main Port Fixed Crane", "FixedCrane", 65.0, "tons", "Dock A", ResourceStatus.Active, 30)]
    [InlineData(2, "TRUCK-T001", "Heavy Duty Terminal Tractor", "Truck", 40.0, "tons", "Yard B", ResourceStatus.Active, 5)]
    [InlineData(3, "FORK-003", "Forklift - Hyster H450", "Forklift", 20.0, "tons", "Warehouse 1", ResourceStatus.UnderMaintenance, 5)]
    public void WhenPassingCorrectData_ThenPhysicalResourceIsInstantiated(
        long id,
        string code,
        string description,
        string kind,
        double capacityValue,
        string capacityUnit,
        string assignedArea,
        ResourceStatus status,
        int setupTime)
    {
        // Arrange
        var qualificationIds = new List<QualificationId> 
        { 
            new QualificationId(1),
            new QualificationId(2)
        };

        // Act
        var resource = new PhysicalResource(
            new PhysicalResourceId(id),
            new ResourceCode(code),
            new ResourceDescription(description),
            Enum.Parse<ResourceKind>(kind),
            new OperationalCapacity(capacityValue, capacityUnit),
            new AssignedArea(assignedArea),
            status,
            new SetupTime(setupTime),
            qualificationIds
        );

        // Assert
        Assert.NotNull(resource);
        Assert.Equal(id, resource.Id.Value);
        Assert.Equal(code, resource.Code.Value);
        Assert.Equal(description, resource.Description.Value);
        Assert.Equal(kind, resource.Kind.ToString());
        Assert.Equal(capacityValue, resource.OperationalCapacity.Value);
        Assert.Equal(capacityUnit, resource.OperationalCapacity.Unit);
        Assert.Equal(assignedArea, resource.AssignedArea?.Value);
        Assert.Equal(status, resource.Status);
        Assert.Equal(setupTime, resource.SetupTime?.Minutes);
        Assert.Equal(2, resource.QualificationRequirements.Count);
    }

    [Theory]
    [InlineData("")]
    [InlineData("       \r\n \t ")]
    [InlineData(null)]
    public void WhenPassingInvalidCode_ThenThrowsException(string code)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new ResourceCode(code)
        );
    }

    [Theory]
    [InlineData("CRANE@001")]
    [InlineData("TRUCK#T001")]
    [InlineData("FORK 003")]
    [InlineData("RS*001")]
    public void WhenPassingCodeWithInvalidCharacters_ThenThrowsException(string code)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new ResourceCode(code)
        );
    }

    [Theory]
    [InlineData("")]
    [InlineData("       \r\n \t ")]
    [InlineData(null)]
    public void WhenPassingInvalidDescription_ThenThrowsException(string description)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new ResourceDescription(description)
        );
    }

    [Fact]
    public void WhenPassingDescriptionTooLong_ThenThrowsException()
    {
        // Arrange
        var longDescription = new string('A', 501);

        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new ResourceDescription(longDescription)
        );
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(-100)]
    public void WhenPassingNegativeCapacity_ThenThrowsException(double capacity)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new OperationalCapacity(capacity, "tons")
        );
    }

    [Theory]
    [InlineData("")]
    [InlineData(null)]
    public void WhenPassingInvalidCapacityUnit_ThenThrowsException(string unit)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new OperationalCapacity(50.0, unit)
        );
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(-30)]
    public void WhenPassingNegativeSetupTime_ThenThrowsException(int minutes)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new SetupTime(minutes)
        );
    }

    [Fact]
    public void WhenCreatingResourceWithDefaultStatus_ShouldBeActive()
    {
        // Act
        var resource = new PhysicalResource(
            new ResourceCode("CRANE-001"),
            new ResourceDescription("Test Crane"),
            ResourceKind.FixedCrane,
            new OperationalCapacity(65, "tons")
        );

        // Assert
        Assert.Equal(ResourceStatus.Active, resource.Status);
    }

    [Fact]
    public void WhenCreatingResource_ShouldGetAllAttributes()
    {
        // Arrange
        var qualificationIds = new List<QualificationId> 
        { 
            new QualificationId(1) 
        };

        var resource = new PhysicalResource(
            new PhysicalResourceId(1),
            new ResourceCode("CRANE-001"),
            new ResourceDescription("Main Port Fixed Crane"),
            ResourceKind.FixedCrane,
            new OperationalCapacity(65, "tons"),
            new AssignedArea("Dock A"),
            ResourceStatus.Active,
            new SetupTime(30),
            qualificationIds
        );

        // Act & Assert
        Assert.Equal(1, resource.Id.Value);
        Assert.Equal("CRANE-001", resource.Code.Value);
        Assert.Equal("Main Port Fixed Crane", resource.Description.Value);
        Assert.Equal(ResourceKind.FixedCrane, resource.Kind);
        Assert.Equal(65, resource.OperationalCapacity.Value);
        Assert.Equal("tons", resource.OperationalCapacity.Unit);
        Assert.Equal("Dock A", resource.AssignedArea?.Value);
        Assert.Equal(ResourceStatus.Active, resource.Status);
        Assert.Equal(30, resource.SetupTime?.Minutes);
        Assert.Single(resource.QualificationRequirements);
    }

    [Fact]
    public void WhenDeactivatingResource_StatusShouldBeInactive()
    {
        // Arrange
        var resource = new PhysicalResource(
            new ResourceCode("CRANE-001"),
            new ResourceDescription("Test Crane"),
            ResourceKind.FixedCrane,
            new OperationalCapacity(65, "tons"),
            null,
            ResourceStatus.Active
        );

        // Act
        resource.Deactivate();

        // Assert
        Assert.Equal(ResourceStatus.Inactive, resource.Status);
    }

    [Fact]
    public void WhenReactivatingResource_StatusShouldBeActive()
    {
        // Arrange
        var resource = new PhysicalResource(
            new ResourceCode("CRANE-001"),
            new ResourceDescription("Test Crane"),
            ResourceKind.FixedCrane,
            new OperationalCapacity(65, "tons"),
            null,
            ResourceStatus.Inactive
        );

        // Act
        resource.Reactivate();

        // Assert
        Assert.Equal(ResourceStatus.Active, resource.Status);
    }

    [Fact]
    public void WhenSettingUnderMaintenance_StatusShouldBeUnderMaintenance()
    {
        // Arrange
        var resource = new PhysicalResource(
            new ResourceCode("CRANE-001"),
            new ResourceDescription("Test Crane"),
            ResourceKind.FixedCrane,
            new OperationalCapacity(65, "tons"),
            null,
            ResourceStatus.Active
        );

        // Act
        resource.SetUnderMaintenance();

        // Assert
        Assert.Equal(ResourceStatus.UnderMaintenance, resource.Status);
    }

    [Fact]
    public void WhenUpdatingResourceDetails_ShouldUpdateCorrectly()
    {
        // Arrange
        var resource = new PhysicalResource(
            new ResourceCode("CRANE-001"),
            new ResourceDescription("Old Description"),
            ResourceKind.FixedCrane,
            new OperationalCapacity(65, "tons"),
            new AssignedArea("Dock A"),
            ResourceStatus.Active,
            new SetupTime(30),
            new List<QualificationId> { new QualificationId(1) }
        );

        var newDescription = new ResourceDescription("Updated Description");
        var newCapacity = new OperationalCapacity(70, "tons");
        var newArea = new AssignedArea("Dock B");
        var newSetupTime = new SetupTime(25);
        var newQualifications = new List<QualificationId> 
        { 
            new QualificationId(2),
            new QualificationId(3)
        };

        // Act
        resource.UpdateDetails(newDescription, newCapacity, newArea, newSetupTime, newQualifications);

        // Assert
        Assert.Equal("Updated Description", resource.Description.Value);
        Assert.Equal(70, resource.OperationalCapacity.Value);
        Assert.Equal("Dock B", resource.AssignedArea?.Value);
        Assert.Equal(25, resource.SetupTime?.Minutes);
        Assert.Equal(2, resource.QualificationRequirements.Count);
        Assert.Contains(resource.QualificationRequirements, q => q.Value == 2);
        Assert.Contains(resource.QualificationRequirements, q => q.Value == 3);
    }

    [Fact]
    public void WhenAddingQualificationRequirement_ShouldAddToList()
    {
        // Arrange
        var resource = new PhysicalResource(
            new ResourceCode("CRANE-001"),
            new ResourceDescription("Test Crane"),
            ResourceKind.FixedCrane,
            new OperationalCapacity(65, "tons")
        );

        var qualificationId = new QualificationId(5);

        // Act
        resource.AddQualificationRequirement(qualificationId);

        // Assert
        Assert.Single(resource.QualificationRequirements);
        Assert.Contains(qualificationId, resource.QualificationRequirements);
    }

    [Fact]
    public void WhenAddingDuplicateQualificationRequirement_ShouldNotAddTwice()
    {
        // Arrange
        var qualificationId = new QualificationId(5);
        var resource = new PhysicalResource(
            new ResourceCode("CRANE-001"),
            new ResourceDescription("Test Crane"),
            ResourceKind.FixedCrane,
            new OperationalCapacity(65, "tons"),
            null,
            null,
            null,
            new List<QualificationId> { qualificationId }
        );

        // Act
        resource.AddQualificationRequirement(qualificationId);

        // Assert
        Assert.Single(resource.QualificationRequirements);
    }

    [Fact]
    public void WhenRemovingQualificationRequirement_ShouldRemoveFromList()
    {
        // Arrange
        var qualificationId = new QualificationId(5);
        var resource = new PhysicalResource(
            new ResourceCode("CRANE-001"),
            new ResourceDescription("Test Crane"),
            ResourceKind.FixedCrane,
            new OperationalCapacity(65, "tons"),
            null,
            null,
            null,
            new List<QualificationId> { qualificationId }
        );

        // Act
        resource.RemoveQualificationRequirement(qualificationId);

        // Assert
        Assert.Empty(resource.QualificationRequirements);
    }

    [Fact]
    public void WhenCreatingResourceWithEmptyQualifications_ShouldAccept()
    {
        // Act
        var resource = new PhysicalResource(
            new ResourceCode("CRANE-001"),
            new ResourceDescription("Test Crane"),
            ResourceKind.FixedCrane,
            new OperationalCapacity(65, "tons"),
            null,
            null,
            null,
            new List<QualificationId>()
        );

        // Assert
        Assert.NotNull(resource);
        Assert.Empty(resource.QualificationRequirements);
    }

    [Fact]
    public void WhenCreatingResourceWithNullQualifications_ShouldInitializeEmptyList()
    {
        // Act
        var resource = new PhysicalResource(
            new ResourceCode("CRANE-001"),
            new ResourceDescription("Test Crane"),
            ResourceKind.FixedCrane,
            new OperationalCapacity(65, "tons"),
            null,
            null,
            null,
            null
        );

        // Assert
        Assert.NotNull(resource.QualificationRequirements);
        Assert.Empty(resource.QualificationRequirements);
    }

    [Fact]
    public void WhenCreatingResourceWithMultipleQualifications_ShouldStoreAll()
    {
        // Arrange
        var qualificationIds = new List<QualificationId>
        {
            new QualificationId(1),
            new QualificationId(2),
            new QualificationId(3),
            new QualificationId(4)
        };

        // Act
        var resource = new PhysicalResource(
            new ResourceCode("CRANE-001"),
            new ResourceDescription("Test Crane"),
            ResourceKind.FixedCrane,
            new OperationalCapacity(65, "tons"),
            null,
            null,
            null,
            qualificationIds
        );

        // Assert
        Assert.Equal(4, resource.QualificationRequirements.Count);
        Assert.Contains(resource.QualificationRequirements, q => q.Value == 1);
        Assert.Contains(resource.QualificationRequirements, q => q.Value == 2);
        Assert.Contains(resource.QualificationRequirements, q => q.Value == 3);
        Assert.Contains(resource.QualificationRequirements, q => q.Value == 4);
    }

    [Fact]
    public void WhenCreatingResourceWithoutAssignedArea_ShouldAccept()
    {
        // Act
        var resource = new PhysicalResource(
            new ResourceCode("TRUCK-MOB-001"),
            new ResourceDescription("Mobile Truck"),
            ResourceKind.Truck,
            new OperationalCapacity(40, "tons")
        );

        // Assert
        Assert.NotNull(resource);
        Assert.Null(resource.AssignedArea);
    }

    [Fact]
    public void WhenCreatingResourceWithoutSetupTime_ShouldAccept()
    {
        // Act
        var resource = new PhysicalResource(
            new ResourceCode("CRANE-001"),
            new ResourceDescription("Test Crane"),
            ResourceKind.FixedCrane,
            new OperationalCapacity(65, "tons")
        );

        // Assert
        Assert.NotNull(resource);
        Assert.Null(resource.SetupTime);
    }

    [Fact]
    public void WhenConvertingResourceCodeToString_ShouldReturnValue()
    {
        // Arrange
        var code = new ResourceCode("CRANE-001");

        // Act
        var result = code.ToString();

        // Assert
        Assert.Equal("CRANE-001", result);
    }

    [Fact]
    public void WhenConvertingResourceDescriptionToString_ShouldReturnValue()
    {
        // Arrange
        var description = new ResourceDescription("Main Port Fixed Crane");

        // Act
        var result = description.ToString();

        // Assert
        Assert.Equal("Main Port Fixed Crane", result);
    }

    [Fact]
    public void WhenConvertingOperationalCapacityToString_ShouldReturnFormattedValue()
    {
        // Arrange
        var capacity = new OperationalCapacity(65, "tons");

        // Act
        var result = capacity.ToString();

        // Assert
        Assert.Equal("65 tons", result);
    }

    [Fact]
    public void WhenConvertingSetupTimeToString_ShouldReturnFormattedValue()
    {
        // Arrange
        var setupTime = new SetupTime(30);

        // Act
        var result = setupTime.ToString();

        // Assert
        Assert.Equal("30 minutes", result);
    }

    [Fact]
    public void WhenComparingResourceCodes_ShouldBeEqual()
    {
        // Arrange
        var code1 = new ResourceCode("CRANE-001");
        var code2 = new ResourceCode("CRANE-001");

        // Act & Assert
        Assert.Equal(code1, code2);
        Assert.True(code1.Equals(code2));
        Assert.Equal(code1.GetHashCode(), code2.GetHashCode());
    }

    [Fact]
    public void WhenComparingDifferentResourceCodes_ShouldNotBeEqual()
    {
        // Arrange
        var code1 = new ResourceCode("CRANE-001");
        var code2 = new ResourceCode("CRANE-002");

        // Act & Assert
        Assert.NotEqual(code1, code2);
        Assert.False(code1.Equals(code2));
    }
}

