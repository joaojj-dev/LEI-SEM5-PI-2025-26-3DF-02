namespace Domain.Model.StorageArea
{
    public class StorageArea
    {
        public SAid Id { get; set; }
        public SAName Name { get; set; }
        public StorageAreaType Type { get; set; }
        public Location Location { get; set; }
        public MaxCapacity MaxCapacity { get; set; }
        public CurrentOccupancy CurrentOccupancy { get; set; }
        public ServedDocks ServedDocks { get; set; }
        public DistancesToDocks DistancesToDocks { get; set; }
        public ComplementaryInfo ComplementaryInfo { get; set; }
    }
}