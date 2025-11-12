using System.Text.Json;
using Planning.WebApi.Models;
using Planning.WebApi.Mappers;
using Application.DTO.PhysicalResource;
using Application.DTO.Staff;

namespace Planning.WebApi.HttpClients;

public interface IResourceApiClient
{
    Task<List<ResourceDto>> GetResourcesByIdsAsync(List<string> resourceIds);
    Task<List<ResourceDto>> GetAllResourcesAsync();
}

public class ResourceApiClient : IResourceApiClient
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<ResourceApiClient> _logger;
    private readonly JsonSerializerOptions _jsonOptions;

    public ResourceApiClient(HttpClient httpClient, ILogger<ResourceApiClient> logger)
    {
        _httpClient = httpClient;
        _logger = logger;
        _jsonOptions = new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        };
    }

    public async Task<List<ResourceDto>> GetResourcesByIdsAsync(List<string> resourceIds)
    {
        try
        {
            if (!resourceIds.Any())
            {
                _logger.LogInformation("No resource IDs provided, fetching all resources");
                return await GetAllResourcesAsync();
            }

            _logger.LogInformation("Fetching {Count} resources from API", resourceIds.Count);
            var resourceList = new List<ResourceDto>();

            foreach (var resourceId in resourceIds)
            {
                try
                {
                    var response = await _httpClient.GetAsync(resourceId);
                    if (response.IsSuccessStatusCode)
                    {
                        var content = await response.Content.ReadAsStringAsync();
                        var resource = JsonSerializer.Deserialize<PhysicalResourceDto>(content, _jsonOptions);
                        if (resource != null)
                        {
                            resourceList.Add(ResourceStaffMapper.MapToResourceDto(resource));
                        }
                    }
                    else
                    {
                        _logger.LogWarning("Failed to fetch resource with ID {ResourceId}: {StatusCode}", resourceId, response.StatusCode);
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error fetching resource with ID {ResourceId}", resourceId);
                }
            }
            _logger.LogInformation("Successfully fetched {Count} resources", resourceList.Count);
            return resourceList;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching resources from API");
            return new List<ResourceDto>();
        }
    }

    public async Task<List<ResourceDto>> GetAllResourcesAsync()
    {
        try
        {
            _logger.LogInformation("Fetching all resources from API");
            var response = await _httpClient.GetAsync("");
            if (response.IsSuccessStatusCode)
            {
                var content = await response.Content.ReadAsStringAsync();
                var resourceList = JsonSerializer.Deserialize<List<PhysicalResourceDto>>(content, _jsonOptions);
                return resourceList?.Select(ResourceStaffMapper.MapToResourceDto).ToList() ?? new List<ResourceDto>();
            }
            else
            {
                _logger.LogWarning("Failed to fetch all resources: {StatusCode}", response.StatusCode);
                return new List<ResourceDto>();
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching all resources from API");
            return new List<ResourceDto>();
        }
    }
}