namespace Domain.Tests;

using Domain.Model.VesselType;

public class VesselTypeTest
{
    [Theory]
    [InlineData("Container Ship", "Large container vessel", 5000, 10, 20, 8, 100.5, 250.0, 4, 150.0, 6000)]
    [InlineData("Bulk Carrier", "Dry bulk cargo vessel", 3000, 8, 15, 6, 80.0, 200.0, 3, 100.0, 4000)]
    [InlineData("Tanker", "Oil and gas tanker", 10000, 12, 25, 10, 120.0, 300.0, 5, 200.0, 12000)]
    public void WhenPassingCorrectData_ThenVesselTypeIsInstantiated(
        string name, 
        string description, 
        int capacity, 
        int maxRows, 
        int maxBays, 
        int maxTiers, 
        double size, 
        double minDockLength, 
        int maxSTSNumber, 
        double volumeOfContainers, 
        int maxTEUCapacity)
    {
        // Act
        var vesselType = new VesselType(
            new VesselTypeName(name),
            new VesselTypeDescription(description),
            new Capacity(capacity),
            new MaxRows(maxRows),
            new MaxBays(maxBays),
            new MaxTiers(maxTiers),
            new Size(size),
            new MinDockLength(minDockLength),
            new MaxSTSNumber(maxSTSNumber),
            new VolumeOfContainers(volumeOfContainers),
            new MaxTEUCapacity(maxTEUCapacity)
        );

        // Assert
        Assert.NotNull(vesselType);
        Assert.Equal(name, vesselType.Name.Value);
        Assert.Equal(description, vesselType.Description.Value);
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
            new VesselTypeName(name)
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
            new VesselTypeDescription(description)
        );
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(-100)]
    public void WhenPassingInvalidCapacity_ThenThrowsException(int capacity)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new Capacity(capacity)
        );
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(-50)]
    public void WhenPassingInvalidMaxRows_ThenThrowsException(int maxRows)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new MaxRows(maxRows)
        );
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(-50)]
    public void WhenPassingInvalidMaxBays_ThenThrowsException(int maxBays)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new MaxBays(maxBays)
        );
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(-50)]
    public void WhenPassingInvalidMaxTiers_ThenThrowsException(int maxTiers)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new MaxTiers(maxTiers)
        );
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(-100.5)]
    public void WhenPassingInvalidSize_ThenThrowsException(double size)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new Size(size)
        );
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(-250.0)]
    public void WhenPassingInvalidMinDockLength_ThenThrowsException(double minDockLength)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new MinDockLength(minDockLength)
        );
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(-10)]
    public void WhenPassingInvalidMaxSTSNumber_ThenThrowsException(int maxSTSNumber)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new MaxSTSNumber(maxSTSNumber)
        );
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(-150.0)]
    public void WhenPassingInvalidVolumeOfContainers_ThenThrowsException(double volumeOfContainers)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new VolumeOfContainers(volumeOfContainers)
        );
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(-6000)]
    public void WhenPassingInvalidMaxTEUCapacity_ThenThrowsException(int maxTEUCapacity)
    {
        // Assert
        Assert.Throws<ArgumentException>(() =>
            // Act
            new MaxTEUCapacity(maxTEUCapacity)
        );
    }

    [Fact]
    public void WhenCreatingVesselType_ShouldGetAllAttributes()
    {
        // Arrange
        var vesselType = new VesselType(
            new VesselTypeName("Container Ship"),
            new VesselTypeDescription("Large container vessel"),
            new Capacity(5000),
            new MaxRows(10),
            new MaxBays(20),
            new MaxTiers(8),
            new Size(100.5),
            new MinDockLength(250.0),
            new MaxSTSNumber(4),
            new VolumeOfContainers(150.0),
            new MaxTEUCapacity(6000)
        );

        // Act & Assert
        Assert.Equal("Container Ship", vesselType.Name.Value);
        Assert.Equal("Large container vessel", vesselType.Description.Value);
        Assert.Equal(5000, vesselType.Capacity.Value);
        Assert.Equal(10, vesselType.MaxNumberOfRows.Value);
        Assert.Equal(20, vesselType.MaxNumberOfBays.Value);
        Assert.Equal(8, vesselType.MaxNumberOfTiers.Value);
        Assert.Equal(100.5, vesselType.Size.Value);
        Assert.Equal(250.0, vesselType.MinDockLength.Value);
        Assert.Equal(4, vesselType.MaxSTSNumber.Value);
        Assert.Equal(150.0, vesselType.VolumeOfContainers.Value);
        Assert.Equal(6000, vesselType.MaxTEUCapacity.Value);
    }

    [Fact]
    public void WhenUpdatingVesselType_ShouldUpdateAllAttributes()
    {
        // Arrange
        var vesselType = new VesselType(
            new VesselTypeName("Container Ship"),
            new VesselTypeDescription("Large container vessel"),
            new Capacity(5000),
            new MaxRows(10),
            new MaxBays(20),
            new MaxTiers(8),
            new Size(100.5),
            new MinDockLength(250.0),
            new MaxSTSNumber(4),
            new VolumeOfContainers(150.0),
            new MaxTEUCapacity(6000)
        );

        // Act
        vesselType.Update(
            new VesselTypeName("Mega Container Ship"),
            new VesselTypeDescription("Extra large container vessel"),
            new Capacity(8000),
            new MaxRows(15),
            new MaxBays(30),
            new MaxTiers(12),
            new Size(150.0),
            new MinDockLength(350.0),
            new MaxSTSNumber(6),
            new VolumeOfContainers(250.0),
            new MaxTEUCapacity(10000)
        );

        // Assert
        Assert.Equal("Mega Container Ship", vesselType.Name.Value);
        Assert.Equal("Extra large container vessel", vesselType.Description.Value);
        Assert.Equal(8000, vesselType.Capacity.Value);
        Assert.Equal(15, vesselType.MaxNumberOfRows.Value);
        Assert.Equal(30, vesselType.MaxNumberOfBays.Value);
        Assert.Equal(12, vesselType.MaxNumberOfTiers.Value);
        Assert.Equal(150.0, vesselType.Size.Value);
        Assert.Equal(350.0, vesselType.MinDockLength.Value);
        Assert.Equal(6, vesselType.MaxSTSNumber.Value);
        Assert.Equal(250.0, vesselType.VolumeOfContainers.Value);
        Assert.Equal(10000, vesselType.MaxTEUCapacity.Value);
    }

    [Fact]
    public void WhenUpdatingWithNullValues_ShouldThrowArgumentNullException()
    {
        // Arrange
        var vesselType = new VesselType(
            new VesselTypeName("Container Ship"),
            new VesselTypeDescription("Large container vessel"),
            new Capacity(5000),
            new MaxRows(10),
            new MaxBays(20),
            new MaxTiers(8),
            new Size(100.5),
            new MinDockLength(250.0),
            new MaxSTSNumber(4),
            new VolumeOfContainers(150.0),
            new MaxTEUCapacity(6000)
        );

        // Assert
        Assert.Throws<ArgumentNullException>(() =>
            vesselType.Update(
                null!,
                new VesselTypeDescription("Description"),
                new Capacity(5000),
                new MaxRows(10),
                new MaxBays(20),
                new MaxTiers(8),
                new Size(100.5),
                new MinDockLength(250.0),
                new MaxSTSNumber(4),
                new VolumeOfContainers(150.0),
                new MaxTEUCapacity(6000)
            )
        );
    }

    [Fact]
    public void WhenSettingId_ShouldSetIdSuccessfully()
    {
        // Arrange
        var vesselType = new VesselType(
            new VesselTypeName("Container Ship"),
            new VesselTypeDescription("Large container vessel"),
            new Capacity(5000),
            new MaxRows(10),
            new MaxBays(20),
            new MaxTiers(8),
            new Size(100.5),
            new MinDockLength(250.0),
            new MaxSTSNumber(4),
            new VolumeOfContainers(150.0),
            new MaxTEUCapacity(6000)
        );

        // Act
        var id = new VesselTypeId(42);
        vesselType.SetId(id);

        // Assert
        Assert.Equal(42, vesselType.Id.Value);
    }

    [Fact]
    public void WhenSettingNullId_ShouldThrowArgumentNullException()
    {
        // Arrange
        var vesselType = new VesselType(
            new VesselTypeName("Container Ship"),
            new VesselTypeDescription("Large container vessel"),
            new Capacity(5000),
            new MaxRows(10),
            new MaxBays(20),
            new MaxTiers(8),
            new Size(100.5),
            new MinDockLength(250.0),
            new MaxSTSNumber(4),
            new VolumeOfContainers(150.0),
            new MaxTEUCapacity(6000)
        );

        // Assert
        Assert.Throws<ArgumentNullException>(() => vesselType.SetId(null!));  // Uso do null-forgiving operator
    }
}
