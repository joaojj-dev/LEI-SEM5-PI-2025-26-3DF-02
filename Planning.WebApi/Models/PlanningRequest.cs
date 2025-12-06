namespace Planning.WebApi.Models;

public class PlanningRequest
{
    public DateTime TargetDate { get; set; }

    /// <summary>
    /// Scheduling algorithm to use: "auto" (default), "optimal" (EDD-based), "greedy" (FCFS), "multi-crane" or "genetic"
    /// Default: "auto"
    /// </summary>
    public string Algorithm { get; set; } = "auto";

    /// <summary>
    /// Time budget (seconds) available for computation; used by the auto selector to pick the appropriate algorithm.
    /// </summary>
    public int? TimeLimitSeconds { get; set; }

    /// <summary>
    /// Optional parameters for the genetic algorithm (US 4.3.1)
    /// </summary>
    public GeneticParameters? GeneticParameters { get; set; }
}

public class GeneticParameters
{
    public int? PopulationSize { get; set; }
    public int? Generations { get; set; }
    public double? MutationRate { get; set; }
    public double? CrossoverRate { get; set; }
    public int? TimeBudgetSeconds { get; set; }

    /// <summary>
    /// Mode: "single" (default) or "multi" to allow multi-crane schedules
    /// </summary>
    public string? Mode { get; set; }
}
