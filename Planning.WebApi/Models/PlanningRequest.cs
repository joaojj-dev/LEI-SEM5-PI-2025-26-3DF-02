namespace Planning.WebApi.Models;

public class PlanningRequest
{
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public List<VesselArrivalDto> VesselArrivals { get; set; } = new();
    public List<int> DockIds { get; set; } = new();
    public List<string> CraneIds { get; set; } = new();
    public List<int> StorageAreaIds { get; set; } = new();
    public List<string> StaffIds { get; set; } = new();
    public Dictionary<string, object>? Constraints { get; set; }

    /// <summary>
    /// Enables multi-crane scheduling strategy when single-crane results in delays.
    /// Default: false (single-crane only)
    /// </summary>
    public bool AllowMultiCrane { get; set; } = false;

    /// <summary>
    /// When true, returns comparison between single-crane and multi-crane strategies.
    /// Only applicable when AllowMultiCrane is true.
    /// </summary>
    public bool CompareStrategies { get; set; } = false;
}
