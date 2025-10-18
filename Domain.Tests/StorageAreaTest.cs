using Domain.Factory;
using Domain.Model;
using Domain.Model.StorageArea;

namespace Domain.Tests
{
    public class StorageAreaTest
    {
        [Fact]
        public void CreateStorageArea_WithValidValues_Succeeds()
        {
            var id = new SAid(1);
            var name = new SAName("Yard A");
            var type = new StorageAreaType("Yard");
            var location = new Location("Sector A1");
            var maxCapacity = new MaxCapacity(1000);
            var currentOccupancy = new CurrentOccupancy(200, 1000);
            var servedDocks = new ServedDocks(new List<int> { 1, 2, 3 });
            var distances = new DistancesToDocks(new Dictionary<string, double> {
                { "Dock 1", 120.5 },
                { "Dock 2", 80.0 },
                { "Dock 3", 99.0 }
            });
            var complementary = new ComplementaryInfo("Covered area");

            var factory = new StorageAreaFactory();
            var storageArea = factory.NewStorageArea(id, name, type, location, maxCapacity, currentOccupancy, servedDocks, distances, complementary);

            Assert.NotNull(storageArea);
            Assert.Equal(id.Value, storageArea.Id.Value);
            Assert.Equal(name.Value, storageArea.Name.Value);
            Assert.Equal(maxCapacity.Value, storageArea.MaxCapacity.Value);
        }

        [Fact]
        public void CreateStorageArea_WithExplicitId_SetsId()
        {
            var id = new SAid(42);
            var name = new SAName("Yard ID");
            var type = new StorageAreaType("Warehouse");
            var location = new Location("Sector ID");
            var maxCapacity = new MaxCapacity(200);
            var currentOccupancy = new CurrentOccupancy(10, 200);
            var servedDocks = new ServedDocks(new List<int> { 1 });
            var distances = new DistancesToDocks(new Dictionary<string, double> { { "Dock 1", 10.0 } });
            var complementary = new ComplementaryInfo("Info");

            var factory = new StorageAreaFactory();
            var storageArea = factory.NewStorageArea(id, name, type, location, maxCapacity, currentOccupancy, servedDocks, distances, complementary);

            Assert.Equal(42, storageArea.Id.Value);
        }

        [Fact]
        public void SAid_Invalid_Throws()
        {
            Assert.Throws<ArgumentException>(() => new SAid(0));
            Assert.Throws<ArgumentException>(() => new SAid(-5));
        }

        [Fact]
        public void CreateStorageArea_CurrentOccupancyGreaterThanMax_Throws()
        {
            Assert.Throws<ArgumentException>(() => new CurrentOccupancy(200, 100));
        }

        [Fact]
        public void SAName_EmptyOrTooLong_Throws()
        {
            Assert.Throws<ArgumentException>(() => new SAName(" "));
            Assert.Throws<ArgumentException>(() => new SAName(new string('X', 51)));
        }

        [Fact]
        public void StorageAreaType_Invalid_Throws()
        {
            Assert.Throws<ArgumentException>(() => new StorageAreaType("Invalid"));
        }

        [Fact]
        public void Location_EmptyOrTooLong_Throws()
        {
            Assert.Throws<ArgumentException>(() => new Location(" "));
            Assert.Throws<ArgumentException>(() => new Location(new string('L', 51)));
        }

        [Fact]
        public void MaxCapacity_NonPositive_Throws()
        {
            Assert.Throws<ArgumentException>(() => new MaxCapacity(0));
            Assert.Throws<ArgumentException>(() => new MaxCapacity(-1));
        }

        [Fact]
        public void CurrentOccupancy_Negative_Throws()
        {
            Assert.Throws<ArgumentException>(() => new CurrentOccupancy(-1, 100));
        }

        [Fact]
        public void ServedDocks_EmptyOrNegative_Throws()
        {
            Assert.Throws<ArgumentException>(() => new ServedDocks(new List<int>()));
            Assert.Throws<ArgumentException>(() => new ServedDocks(new List<int> { -1 }));
        }

        [Fact]
        public void DistancesToDocks_Empty_Throws()
        {
            Assert.Throws<ArgumentException>(() => new DistancesToDocks(new Dictionary<string, double>()));
        }

        [Fact]
        public void Factory_MissingDistanceForDock_Throws()
        {
            var id = new SAid(1);
            var name = new SAName("Yard A");
            var type = new StorageAreaType("Yard");
            var location = new Location("Sector A1");
            var maxCapacity = new MaxCapacity(1000);
            var currentOccupancy = new CurrentOccupancy(100, 1000);
            var servedDocks = new ServedDocks(new List<int> { 1, 2 });
            var distances = new DistancesToDocks(new Dictionary<string, double> { { "Dock 1", 10.0 } });
            var complementary = new ComplementaryInfo("Info");

            var factory = new StorageAreaFactory();
            Assert.Throws<ArgumentException>(() =>
                factory.NewStorageArea(id, name, type, location, maxCapacity, currentOccupancy, servedDocks, distances, complementary));
        }

        [Fact]
        public void Factory_CountMismatch_Throws()
        {
            var id = new SAid(1);
            var name = new SAName("Yard A");
            var type = new StorageAreaType("Yard");
            var location = new Location("Sector A1");
            var maxCapacity = new MaxCapacity(1000);
            var currentOccupancy = new CurrentOccupancy(100, 1000);
            var servedDocks = new ServedDocks(new List<int> { 1, 2, 3 });
            var distances = new DistancesToDocks(new Dictionary<string, double> {
                { "Dock 1", 120.5 },
                { "Dock 2", 80.0 }
            });
            var complementary = new ComplementaryInfo("Info");

            var factory = new StorageAreaFactory();
            Assert.Throws<ArgumentException>(() =>
                factory.NewStorageArea(id, name, type, location, maxCapacity, currentOccupancy, servedDocks, distances, complementary));
        }
    }
}