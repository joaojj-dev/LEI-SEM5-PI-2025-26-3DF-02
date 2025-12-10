namespace OEM.Backend.Models;

public class ComplementaryTaskCategoryRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}

public class ComplementaryTaskCategoryUpdateRequest
{
    public string? Name { get; set; }
    public string? Description { get; set; }
}

public class ComplementaryTaskRequest
{
    public Guid VesselVisitExecutionId { get; set; }
    public Guid CategoryId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Impact { get; set; }
    public DateTimeOffset? StartTime { get; set; }
    public DateTimeOffset? EndTime { get; set; }
    public string? ResourcesUsed { get; set; }
}

public class ComplementaryTaskUpdateRequest
{
    public Guid? VesselVisitExecutionId { get; set; }
    public Guid? CategoryId { get; set; }
    public string? Title { get; set; }
    public string? Impact { get; set; }
    public DateTimeOffset? StartTime { get; set; }
    public DateTimeOffset? EndTime { get; set; }
    public string? ResourcesUsed { get; set; }
}
