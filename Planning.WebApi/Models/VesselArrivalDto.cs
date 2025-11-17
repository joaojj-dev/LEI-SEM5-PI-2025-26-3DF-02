namespace Planning.WebApi.Models;

public class VesselArrivalDto
{
    public int VesselId { get; set; }
    public DateTime ArrivalTime { get; set; }
    public DateTime DesiredDepartureTime { get; set; }
    public List<CargoOperationDto> Operations { get; set; } = new();
}

public class CargoOperationDto
{
    public string OperationType { get; set; } = default!;
    public int EstimatedDuration { get; set; }
    public int StorageAreaId { get; set; }
}