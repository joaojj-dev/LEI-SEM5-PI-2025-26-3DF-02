// csharp
using System;
using Domain.Model.Vessel;
using Domain.Model.VesselType;
using Xunit;

namespace Domain.Tests
{
    public class VesselTest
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
        public void WhenPassingCorrectData_ThenVesselIsInstantiated()
        {
            // Arrange
            var vesselType = CreateSampleVesselType();

            // Act
            var vessel = new Vessel("1234567", "Evergreen", vesselType, "Maersk");

            // Assert
            Assert.NotNull(vessel);
            Assert.Equal("Evergreen", vessel.Name.Value);
            Assert.Equal("Maersk", vessel.Operator.Value);
            Assert.Equal(vesselType, vessel.VesselType);
            Assert.NotNull(vessel.ImoNumber);
            Assert.Equal("1234567", vessel.ImoNumber.Value);
        }

        [Theory]
        [InlineData("")]
        [InlineData("    \r\n\t ")]
        [InlineData(null)]
        public void WhenPassingInvalidImo_ThenThrowsException(string imo)
        {
            var vesselType = CreateSampleVesselType();
            Assert.Throws<ArgumentException>(() =>
                new Vessel(imo!, "Name", vesselType, "Operator")
            );
        }

        [Theory]
        [InlineData("")]
        [InlineData("    \r\n\t ")]
        [InlineData(null)]
        public void WhenPassingInvalidName_ThenThrowsException(string name)
        {
            var vesselType = CreateSampleVesselType();
            Assert.Throws<ArgumentException>(() =>
                new Vessel("1234567", name!, vesselType, "Operator")
            );
        }

        [Theory]
        [InlineData("")]
        [InlineData("    \r\n\t ")]
        [InlineData(null)]
        public void WhenPassingInvalidOperator_ThenThrowsException(string operatorName)
        {
            var vesselType = CreateSampleVesselType();
            Assert.Throws<ArgumentException>(() =>
                new Vessel("1234567", "Name", vesselType, operatorName!)
            );
        }

        [Fact]
        public void WhenUpdatingVessel_ShouldUpdateNameOperatorAndVesselType()
        {
            // Arrange
            var vesselType1 = CreateSampleVesselType();
            var vessel = new Vessel("1234567", "OldName", vesselType1, "OldOperator");

            var vesselType2 = new VesselType(
                new VesselTypeName("Tanker"),
                new VesselTypeDescription("Oil tanker"),
                new Capacity(10000),
                new MaxRows(12),
                new MaxBays(25),
                new MaxTiers(10),
                new Size(120.0),
                new MinDockLength(300.0),
                new MaxSTSNumber(5),
                new VolumeOfContainers(200.0),
                new MaxTEUCapacity(12000)
            );

            // Act
            vessel.UpdateName("NewName");
            vessel.UpdateOperator("NewOperator");
            vessel.UpdateVesselType(vesselType2);

            // Assert
            Assert.Equal("NewName", vessel.Name.Value);
            Assert.Equal("NewOperator", vessel.Operator.Value);
            Assert.Equal(vesselType2, vessel.VesselType);
        }

        [Fact]
        public void WhenSettingId_ShouldSetIdSuccessfully()
        {
            // Arrange
            var vesselType = CreateSampleVesselType();
            var vessel = new Vessel("1234567", "Name", vesselType, "Operator");

            // Act
            vessel.SetId(42);

            // Assert
            Assert.Equal(42, vessel.Id);
        }
    }
}
