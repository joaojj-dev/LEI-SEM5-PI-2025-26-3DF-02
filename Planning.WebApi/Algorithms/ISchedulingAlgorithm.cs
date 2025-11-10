using Planning.WebApi.Models;

namespace Planning.WebApi.Algorithms;

public interface ISchedulingAlgorithm
{
    List<ScheduledTask> Schedule(
        List<StaffDto> staff, 
        List<ResourceDto> resources, 
        PlanningRequest request);
}