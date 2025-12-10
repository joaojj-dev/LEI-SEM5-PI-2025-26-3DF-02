using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OEM.Backend.Models;
using OEM.Backend.Services;
using System.Text.Json;

namespace OEM.Backend.Controllers;

[ApiController]
[Route("api/vessel-visit-notifications")]
public class VesselVisitNotificationsController : ControllerBase
{
    private readonly IEntityStore<OperationPlan> _planStore;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IConfiguration _configuration;
    private readonly ILogger<VesselVisitNotificationsController> _logger;

    public VesselVisitNotificationsController(
        IEntityStore<OperationPlan> planStore,
        IHttpClientFactory httpClientFactory,
        IConfiguration configuration,
        ILogger<VesselVisitNotificationsController> logger)
    {
        _planStore = planStore;
        _httpClientFactory = httpClientFactory;
        _configuration = configuration;
        _logger = logger;
    }

    [HttpGet("missing-plans")]
    [Authorize(Policy = "Operations.Read")]
    public async Task<ActionResult<IEnumerable<VvnWithoutPlanDto>>> GetVvnsWithoutPlans([FromQuery] DateTimeOffset? from, [FromQuery] DateTimeOffset? to)
    {
        try
        {
            // Get all VVNs from WebApi
            var vvns = await FetchVvnsFromWebApiAsync();

            // Filter by date range if provided
            if (from.HasValue)
            {
                vvns = vvns.Where(v => v.EstimatedArrival >= from.Value).ToList();
            }
            if (to.HasValue)
            {
                vvns = vvns.Where(v => v.EstimatedArrival <= to.Value).ToList();
            }

            // Get all operation plans
            var plans = _planStore.GetAll().ToList();

            // Find VVNs without operation plans
            // A VVN has a plan if there's an operation with matching VesselId or VesselName on the same target date
            var vvnsWithoutPlans = new List<VvnWithoutPlanDto>();

            foreach (var vvn in vvns)
            {
                var targetDate = vvn.EstimatedArrival.ToString("yyyy-MM-dd");
                var hasPlan = plans.Any(p =>
                    p.TargetDate == targetDate &&
                    p.Operations.Any(op =>
                        (!string.IsNullOrWhiteSpace(op.VesselId) && op.VesselId == vvn.VesselId.ToString()) ||
                        (!string.IsNullOrWhiteSpace(op.VesselName) && op.VesselName.Equals(vvn.VesselName, StringComparison.OrdinalIgnoreCase))
                    )
                );

                if (!hasPlan)
                {
                    vvnsWithoutPlans.Add(new VvnWithoutPlanDto
                    {
                        VvnId = vvn.Id,
                        VesselId = vvn.VesselId,
                        VesselName = vvn.VesselName,
                        EstimatedArrival = vvn.EstimatedArrival,
                        EstimatedDeparture = vvn.EstimatedDeparture,
                        TargetDate = targetDate,
                        Status = vvn.Status,
                        PreferredDockId = vvn.PreferredDockId
                    });
                }
            }

            // Group by target date
            var grouped = vvnsWithoutPlans
                .GroupBy(v => v.TargetDate)
                .OrderBy(g => g.Key)
                .SelectMany(g => g.OrderBy(v => v.EstimatedArrival))
                .ToList();

            _logger.LogInformation("Found {Count} VVNs without operation plans (out of {Total} total VVNs)", vvnsWithoutPlans.Count, vvns.Count);

            return Ok(grouped);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching VVNs without plans");
            return StatusCode(500, new { message = "Failed to retrieve VVNs without plans", error = ex.Message });
        }
    }

    private async Task<List<VvnDto>> FetchVvnsFromWebApiAsync()
    {
        var webApiUrl = _configuration["ExternalApis:VesselVisitService"] ?? "http://localhost:5005/api/VesselVisitNotification";

        var client = _httpClientFactory.CreateClient();

        // Add authentication token if available
        var token = Request.Headers["Authorization"].FirstOrDefault()?.Replace("Bearer ", "");
        if (!string.IsNullOrWhiteSpace(token))
        {
            client.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", token);
        }

        _logger.LogInformation("Fetching VVNs from {Url}", webApiUrl);
        var response = await client.GetAsync(webApiUrl);
        response.EnsureSuccessStatusCode();

        var json = await response.Content.ReadAsStringAsync();
        var vvns = JsonSerializer.Deserialize<List<VvnDto>>(json, new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        }) ?? new List<VvnDto>();

        // Filter only approved/accepted statuses
        var allowedStatuses = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "Approved",
            "Accepted",
            "InProgress",
            "In Progress"
        };

        return vvns.Where(v => allowedStatuses.Contains(v.Status?.Trim() ?? "")).ToList();
    }
}

public class VvnDto
{
    public int Id { get; set; }
    public int VesselId { get; set; }
    public string VesselName { get; set; } = string.Empty;
    public long RepresentativeId { get; set; }
    public int PreferredDockId { get; set; }
    public DateTimeOffset EstimatedArrival { get; set; }
    public DateTimeOffset EstimatedDeparture { get; set; }
    public string Status { get; set; } = string.Empty;
}

public class VvnWithoutPlanDto
{
    public int VvnId { get; set; }
    public int VesselId { get; set; }
    public string VesselName { get; set; } = string.Empty;
    public DateTimeOffset EstimatedArrival { get; set; }
    public DateTimeOffset EstimatedDeparture { get; set; }
    public string TargetDate { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int PreferredDockId { get; set; }
}

