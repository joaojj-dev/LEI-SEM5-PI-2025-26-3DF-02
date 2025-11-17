using System.Text.Json;
using Microsoft.Extensions.Configuration;
using Planning.WebApi.Models;
//using Application.DTO.Dock;
using Application.DTO.Vessel;
using Application.DTO;
using System.Text.Json.Serialization;

namespace Planning.WebApi.Services;

public interface IPlanningService
{
    Task<PlanningResponse?> ComputePlanningAsync(PlanningRequest request);
    Task<List<VesselDto>> GetVesselsAsync();
    //ANTIGO DAS DOCAS Task<List<DockDto>> GetDocksAsync();
    Task<List<Models.DockDto>> GetDocks();
    Task<List<StorageAreaDTO>> GetStorageAreasAsync();
}

public class PlanningService : IPlanningService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;
    private readonly ILogger<PlanningService> _logger;

    public PlanningService(HttpClient httpClient, IConfiguration configuration, ILogger<PlanningService> logger)
    {
        _httpClient = httpClient;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task<List<VesselDto>> GetVesselsAsync()
    {
        var url = _configuration["ExternalApis:VesselApi"]!;
        var response = await _httpClient.GetAsync(url);

        if (!response.IsSuccessStatusCode)
        {
            _logger.LogWarning("Failed to fetch vessels from {Url}", url);
            return new List<VesselDto>();
        }

        return await response.Content.ReadFromJsonAsync<List<VesselDto>>() ?? new();
    }

    //ANTIGO DAS DOCAS
    /*public async Task<List<DockDto>> GetDocksAsync()
    {
        var url = _configuration["ExternalApis:DockApi"]!;
        var response = await _httpClient.GetAsync(url);

        if (!response.IsSuccessStatusCode)
        {
            _logger.LogWarning("Failed to fetch docks from {Url}", url);
            return new List<DockDto>();
        }

        return await response.Content.ReadFromJsonAsync<List<DockDto>>() ?? new();
    }*/
    public async Task<List<DockDto>> GetDocks()
    {
        var url = _configuration["ExternalApis:DockApi"]!;
        var response = await _httpClient.GetAsync(url);

        if (!response.IsSuccessStatusCode)
        {
            _logger.LogWarning("Failed to fetch docks from {Url}", url);
            return new List<DockDto>();
        }

        return await response.Content.ReadFromJsonAsync<List<DockDto>>() ?? new();
    }

    public async Task<List<StorageAreaDTO>> GetStorageAreasAsync()
    {
        var url = _configuration["ExternalApis:StorageAreaApi"]!;
        var response = await _httpClient.GetAsync(url);

        if (!response.IsSuccessStatusCode)
        {
            _logger.LogWarning("Failed to fetch storage areas from {Url}", url);
            return new List<StorageAreaDTO>();
        }

        return await response.Content.ReadFromJsonAsync<List<StorageAreaDTO>>() ?? new();
    }

    public async Task<PlanningResponse?> ComputePlanningAsync(PlanningRequest request)
    {
        var prologPayload = new
        {
            start_date = request.StartDate.ToString("o"),
            end_date = request.EndDate.ToString("o"),
            vessels = request.VesselArrivals.Select(v => new
            {
                vessel_id = v.VesselId,
                arrival = v.ArrivalTime.ToString("o"),
                desired_departure = v.DesiredDepartureTime.ToString("o"),
                operations = v.Operations.Select(op => new
                {
                    type = op.OperationType.ToLower(),
                    duration = op.EstimatedDuration,
                    storage_area_id = op.StorageAreaId
                })
            }),
            docks = request.DockIds,
            cranes = request.CraneIds,
            storage_areas = request.StorageAreaIds,
            staff = request.StaffIds
        };

        var prologUrl = _configuration["PrologApi:BaseUrl"] + "/api/pp/vessel-scheduling";

        try
        {
            var response = await _httpClient.PostAsJsonAsync(prologUrl, prologPayload);

            var responseBody = await response.Content.ReadAsStringAsync();
            _logger.LogInformation("Prolog response: {Response}", responseBody);

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning("Prolog service returned {StatusCode}", response.StatusCode);
                return null;
            }

            var prologResult = await response.Content.ReadFromJsonAsync<PrologScheduleResult>();

            if (prologResult == null || prologResult.Schedule == null)
            {
                _logger.LogWarning("Prolog service returned null response");
                return new PlanningResponse
                {
                    PlanId = Guid.NewGuid().ToString(),
                    GeneratedAt = DateTime.UtcNow,
                    Status = "Failed",
                    Message = "Prolog service returned no schedule",
                    TotalDelay = 0,
                    Schedule = new List<ScheduledTaskDetail>()
                };
            }

            return new PlanningResponse
            {
                PlanId = Guid.NewGuid().ToString(),
                GeneratedAt = DateTime.UtcNow,
                Status = prologResult.Status ?? "Unknown",
                Message = prologResult.Message ?? "No message",
                TotalDelay = prologResult.TotalDelay,
                Schedule = prologResult.Schedule
                    .Where(s => s != null) // ← FILTRA nulls
                    .Select(s => new ScheduledTaskDetail
                    {
                        TaskId = s.TaskId.ToString(),
                        VesselId = s.VesselId,
                        DockId = s.DockId,
                        CraneId = s.CraneId ?? "N/A",
                        StaffId = s.StaffId ?? "N/A",
                        StartTime = s.StartTime ?? DateTime.UtcNow.ToString("o"),
                        EndTime = s.EndTime ?? DateTime.UtcNow.ToString("o"),
                        OperationType = s.OperationType ?? "Unknown"
                    }).ToList()
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error calling Prolog service");
            return null;
        }
    }
}

public class PrologScheduleResult
{
    [JsonPropertyName("status")]
    public string Status { get; set; } = default!;

    [JsonPropertyName("message")]
    public string Message { get; set; } = default!;

    [JsonPropertyName("total_delay")]
    public double TotalDelay { get; set; }

    [JsonPropertyName("schedule")]
    public List<PrologTask> Schedule { get; set; } = new();
}


public class PrologTask
{
    [JsonPropertyName("task_id")]
    public int TaskId { get; set; }

    [JsonPropertyName("vessel_id")]
    public int VesselId { get; set; }

    [JsonPropertyName("dock_id")]
    public int DockId { get; set; }

    [JsonPropertyName("crane_id")]
    public string CraneId { get; set; } = default!;

    [JsonPropertyName("staff_id")]
    public string StaffId { get; set; } = default!;

    [JsonPropertyName("start_time")]
    public string StartTime { get; set; } = default!;

    [JsonPropertyName("end_time")]
    public string EndTime { get; set; } = default!;

    [JsonPropertyName("operation_type")]
    public string OperationType { get; set; } = default!;
}