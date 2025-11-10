using Planning.WebApi.Algorithms;
using Planning.WebApi.HttpClients;
using Planning.WebApi.Models;

namespace Planning.WebApi.Services;

public class PlanningService : IPlanningService
{
    private readonly IStaffApiClient _staffClient;
    private readonly IResourceApiClient _resourceClient;
    private readonly ISchedulingAlgorithm _algorithm;
    private readonly ILogger<PlanningService> _logger;
    
    public PlanningService(
        IStaffApiClient staffClient,
        IResourceApiClient resourceClient,
        ISchedulingAlgorithm algorithm,
        ILogger<PlanningService> logger)
    {
        _staffClient = staffClient;
        _resourceClient = resourceClient;
        _algorithm = algorithm;
        _logger = logger;
    }
    
    public async Task<PlanningResponse> ComputePlanningAsync(PlanningRequest request)
    {
        try
        {
            _logger.LogInformation("Starting planning computation for period {StartDate} to {EndDate}", 
                request.StartDate, request.EndDate);
            
            // Validate request
            if (request.StartDate >= request.EndDate)
            {
                return new PlanningResponse
                {
                    PlanId = Guid.NewGuid().ToString(),
                    GeneratedAt = DateTime.UtcNow,
                    Status = "Failed",
                    Message = "Start date must be before end date"
                };
            }
            
            // Consumir dados dos outros módulos via APIs
            var staff = await _staffClient.GetStaffByIdsAsync(request.StaffIds);
            var resources = await _resourceClient.GetResourcesByIdsAsync(request.ResourceIds);
            
            _logger.LogInformation("Retrieved {StaffCount} staff and {ResourceCount} resources", 
                staff.Count, resources.Count);
            
            // Executar algoritmo de planeamento (não persiste dados - apenas computa)
            var schedule = _algorithm.Schedule(staff, resources, request);
            
            _logger.LogInformation("Generated schedule with {TaskCount} tasks", schedule.Count);
            
            return new PlanningResponse
            {
                PlanId = Guid.NewGuid().ToString(),
                Tasks = schedule,
                GeneratedAt = DateTime.UtcNow,
                Status = "Success",
                Message = $"Successfully generated {schedule.Count} scheduled tasks"
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error computing planning");
            return new PlanningResponse
            {
                PlanId = Guid.NewGuid().ToString(),
                GeneratedAt = DateTime.UtcNow,
                Status = "Failed",
                Message = $"Error computing planning: {ex.Message}"
            };
        }
    }
}
