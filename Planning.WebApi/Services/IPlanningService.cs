using Planning.WebApi.Models;

namespace Planning.WebApi.Services;

public interface IPlanningService
{
    Task<PlanningResponse> ComputePlanningAsync(PlanningRequest request);
}
