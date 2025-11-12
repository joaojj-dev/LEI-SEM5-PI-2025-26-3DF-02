using System.Text.Json;
using Planning.WebApi.Models;
using Planning.WebApi.Mappers;
using Application.DTO.Staff;
using Application.DTO.PhysicalResource;

namespace Planning.WebApi.HttpClients;

public interface IStaffApiClient
{
    Task<List<StaffDto>> GetStaffByIdsAsync(List<string> staffIds);
    Task<List<StaffDto>> GetAllStaffAsync();
}

public class StaffApiClient : IStaffApiClient
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<StaffApiClient> _logger;
    private readonly JsonSerializerOptions _jsonOptions;

    public StaffApiClient(HttpClient httpClient, ILogger<StaffApiClient> logger)
    {
        _httpClient = httpClient;
        _logger = logger;
        _jsonOptions = new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        };
    }

    public async Task<List<StaffDto>> GetStaffByIdsAsync(List<string> staffIds)
    {
        try
        {
            if (!staffIds.Any())
            {
                _logger.LogInformation("No staff IDs provided, fetching all staff");
                return await GetAllStaffAsync();
            }

            _logger.LogInformation("Fetching {Count} staff members from API", staffIds.Count);
            var staffList = new List<StaffDto>();
            foreach (var staffId in staffIds)
            {
                try
                {
                    var response = await _httpClient.GetAsync(staffId);
                    if (response.IsSuccessStatusCode)
                    {
                        var content = await response.Content.ReadAsStringAsync();
                        var staff = JsonSerializer.Deserialize<StaffDTO>(content, _jsonOptions);
                        if (staff != null)
                        {
                            staffList.Add(ResourceStaffMapper.MapToStaffDto(staff));
                        }
                    }
                    else
                    {
                        _logger.LogWarning("Failed to fetch staff with ID {StaffId}: {StatusCode}", staffId, response.StatusCode);
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error fetching staff with ID {StaffId}", staffId);
                }
            }
            _logger.LogInformation("Successfully fetched {Count} staff members", staffList.Count);
            return staffList;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching staff from API");
            return new List<StaffDto>();
        }
    }

    public async Task<List<StaffDto>> GetAllStaffAsync()
    {
        try
        {
            _logger.LogInformation("Fetching all staff from API");
            var response = await _httpClient.GetAsync("");
            if (response.IsSuccessStatusCode)
            {
                var content = await response.Content.ReadAsStringAsync();
                var staffList = JsonSerializer.Deserialize<List<StaffDTO>>(content, _jsonOptions);
                return staffList?.Select(ResourceStaffMapper.MapToStaffDto).ToList() ?? new List<StaffDto>();
            }
            else
            {
                _logger.LogWarning("Failed to fetch all staff: {StatusCode}", response.StatusCode);
                return new List<StaffDto>();
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching all staff from API");
            return new List<StaffDto>();
        }
    }
}