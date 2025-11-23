namespace Planning.WebApi.Models;

public class PlanningRequest
{
    public DateTime TargetDate { get; set; }

    /// <summary>
    /// Scheduling algorithm to use: "optimal" (EDD-based) or "greedy" (FCFS)
    /// Default: "optimal"
    /// </summary>
    public string Algorithm { get; set; } = "optimal";
}