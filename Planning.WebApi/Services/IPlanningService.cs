using Planning.WebApi.Models;

namespace Planning.WebApi.Services;

public interface IPlanningService
{
    Task<PlanningResponse> ComputePlanningAsync(PlanningRequest request);
    Task<PlanningResponse> RebalanceScheduleAsync(PlanningRequest request);
    Task ConfirmRebalanceAsync(ConfirmRebalanceRequest request);
    Task<List<VesselVisitNotificationResponseDTO>> GetVesselVisitNotificationsForDateAsync(DateTime targetDate);
    Task<List<DockDto>> GetDocksAsync();
    Task<List<ResourceDto>> GetCranesAsync();
    Task<List<StaffDto>> GetStaffAsync();
    Task<List<StorageAreaDto>> GetStorageAreasAsync();
}