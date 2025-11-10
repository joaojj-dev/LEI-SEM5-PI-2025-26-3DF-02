using Planning.WebApi.Models;

namespace Planning.WebApi.Algorithms;

public class SchedulingAlgorithm : ISchedulingAlgorithm
{
    private readonly ILogger<SchedulingAlgorithm> _logger;

    public SchedulingAlgorithm(ILogger<SchedulingAlgorithm> logger)
    {
        _logger = logger;
    }

    public List<ScheduledTask> Schedule(
        List<StaffDto> staff, 
        List<ResourceDto> resources, 
        PlanningRequest request)
    {
        _logger.LogInformation("Starting scheduling algorithm");
        
        var scheduledTasks = new List<ScheduledTask>();
        
        if (!staff.Any() || !resources.Any())
        {
            _logger.LogWarning("No staff or resources available for scheduling");
            return scheduledTasks;
        }

        // Simple round-robin scheduling algorithm
        // Este é um algoritmo básico - pode ser expandido com lógica mais complexa
        var currentTime = request.StartDate;
        var taskDuration = TimeSpan.FromHours(4); // 4 hours per task by default
        var staffIndex = 0;
        var resourceIndex = 0;

        while (currentTime < request.EndDate)
        {
            var currentStaff = staff[staffIndex % staff.Count];
            var currentResource = resources[resourceIndex % resources.Count];

            var taskEndTime = currentTime.Add(taskDuration);
            if (taskEndTime > request.EndDate)
                taskEndTime = request.EndDate;

            var task = new ScheduledTask
            {
                TaskId = Guid.NewGuid().ToString(),
                StaffId = currentStaff.Id,
                ResourceId = currentResource.Id,
                StartTime = currentTime,
                EndTime = taskEndTime,
                Description = $"Task assigned to {currentStaff.Name} using {currentResource.Name}"
            };

            scheduledTasks.Add(task);
            
            currentTime = taskEndTime;
            staffIndex++;
            resourceIndex++;
            
            // Prevent infinite loop
            if (scheduledTasks.Count > 1000)
            {
                _logger.LogWarning("Maximum task limit reached (1000 tasks)");
                break;
            }
        }

        _logger.LogInformation("Scheduling completed with {TaskCount} tasks", scheduledTasks.Count);
        return scheduledTasks;
    }
}