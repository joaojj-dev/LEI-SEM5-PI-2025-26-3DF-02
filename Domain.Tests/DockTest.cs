﻿namespace Domain.Tests;

using Domain.Model.Dock;
using Domain.Model.VesselType;

public class DockTest
{
    private VesselType CreateSampleVesselType() =>
        new VesselType(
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

    [Fact]
    public void WhenPassingCorrectData_ThenDockIsInstantiated()
    {
        // Arrange
        var dock = new Dock(
            new DockId(1),
            new DockName("Dock A"),
            new DockLocation("North Quay"),
            new DockLength(300.0),
            new DockDepth(12.5),
            new DockMaxDraft(11.0),
            new AllowedVesselTypes(new List<VesselType> { CreateSampleVesselType() })
        );

        // Assert
        Assert.NotNull(dock);
        Assert.Equal("Dock A", dock.Name.Name);
        Assert.Equal("North Quay", dock.Location.Location);
        Assert.Equal(300.0, dock.Length.Length);
        Assert.Equal(12.5, dock.Depth.Depth);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-10)]
    public void WhenPassingInvalidLength_ThenThrowsException(double length)
    {
        Assert.Throws<ArgumentException>(() => new DockLength(length));
    }
}
