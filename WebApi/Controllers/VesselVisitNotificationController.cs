using Application.DTO.Organization;
using Application.DTOs.VesselVisitNotification;
using Application.IService;
using Application.Services.Organization;
using Domain.Model.VesselVisitNotification;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net.Http;
using System.Text.Json;

namespace WebApi.Controllers;

[ApiController]
[Route("api/VesselVisitNotification")]
[Authorize]
public class VesselVisitNotificationController : ControllerBase
{
    private readonly IVesselVisitNotificationService _service;
    private readonly IOrganizationService _organizationService;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IConfiguration _configuration;
    private readonly ILogger<VesselVisitNotificationController> _logger;

    public VesselVisitNotificationController(
        IVesselVisitNotificationService service,
        IOrganizationService organizationService,
        IHttpClientFactory httpClientFactory,
        IConfiguration configuration,
        ILogger<VesselVisitNotificationController> logger)
    {
        _service = service;
        _organizationService = organizationService;
        _httpClientFactory = httpClientFactory;
        _configuration = configuration;
        _logger = logger;
    }

    [HttpPost]
    [Authorize(Policy = "ShippingAgentOrAdmin")]
    public async Task<ActionResult<VesselVisitNotificationResponseDTO>> Create([FromBody] CreateVesselVisitNotificationDTO dto)
    {
        try
        {
            var result = await _service.CreateNotification(dto);
            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "ShippingAgentOrAdmin")]
    public async Task<ActionResult<VesselVisitNotificationResponseDTO>> Update(int id, [FromBody] UpdateVesselVisitNotificationDTO dto)
    {
        try
        {
            var result = await _service.UpdateNotification(id, dto);
            return result == null ? NotFound() : Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "ShippingAgentOrAdmin")]
    public async Task<ActionResult> Delete(int id)
    {
        var existing = await _service.GetById(id);
        if (existing == null) return NotFound();

        OperationPlanDeleteResponse deleteResult;
        try
        {
            deleteResult = await DeleteOperationPlansForVvn(id);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to delete operation plans linked to VVN {Id}", id);
            return StatusCode(502, new { message = "Failed to delete operation plans linked to this VVN", error = ex.Message });
        }

        var success = await _service.DeleteNotification(id);
        if (!success) return NotFound();

        var deletedCount = deleteResult.DeletedCount;
        var message = deletedCount > 0
            ? $"Notificacao eliminada. Foram eliminados {deletedCount} operation plan(s) associados a esta VVN."
            : "Notificacao eliminada.";

        return Ok(new
        {
            message,
            deletedOperationPlans = deletedCount,
            deletedPlanIds = deleteResult.PlanIds
        });
    }

    [HttpGet("{id}")]
    [Authorize(Policy = "NotificationReaders")]
    public async Task<ActionResult<VesselVisitNotificationResponseDTO>> GetById(int id)
    {
        var result = await _service.GetById(id);
        return result == null ? NotFound() : Ok(result);
    }

    [HttpGet]
    [Authorize(Policy = "NotificationReaders")]
    public async Task<ActionResult<IEnumerable<VesselVisitNotificationResponseDTO>>> GetAll()
    {
        var result = await _service.GetAll();
        return Ok(result);
    }

    [HttpGet("status/{status}")]
    [Authorize(Policy = "NotificationReaders")]
    public async Task<ActionResult<IEnumerable<VesselVisitNotificationResponseDTO>>> GetByStatus(NotificationStatus status)
    {
        var result = await _service.GetByStatus(status);
        return Ok(result);
    }

    [HttpGet("vessel/{vesselId}")]
    [Authorize(Policy = "NotificationReaders")]
    public async Task<ActionResult<IEnumerable<VesselVisitNotificationResponseDTO>>> GetByVesselId(int vesselId)
    {
        var result = await _service.GetByVesselId(vesselId);
        return Ok(result);
    }

    [HttpGet("representative/{representativeId}")]
    [Authorize(Policy = "NotificationReaders")]
    public async Task<ActionResult<IEnumerable<VesselVisitNotificationResponseDTO>>> GetByRepresentativeId(long representativeId)
    {
        var result = await _service.GetByRepresentativeId(representativeId);
        return Ok(result);
    }
    
    [HttpGet("Organization/{OrganizationId}")]
    [Authorize(Policy = "NotificationReaders")]
    public async Task<ActionResult<IEnumerable<VesselVisitNotificationResponseDTO>>> GetByOrganizationId(long OrganizationId)
    {
        OrganizationDTO? org = await _organizationService.GetById(OrganizationId);
        if (org == null)
            return NotFound();
        List<VesselVisitNotificationResponseDTO> orgVesselNotifications = new List<VesselVisitNotificationResponseDTO>();
        foreach (var representative in org.Representatives)
        {
            foreach (var notification in await _service.GetByRepresentativeId(representative.Id))
            {
                orgVesselNotifications.Add(notification);
            }
        }
        return Ok(orgVesselNotifications);
    }
    
    [HttpGet("Organization/Sorted/{OrganizationId}")]
    [Authorize(Policy = "NotificationReaders")]
    public async Task<ActionResult<IEnumerable<VesselVisitNotificationResponseDTO>>> GetByOrganizationIdSorted(long OrganizationId, string sort)
    {
        OrganizationDTO? org = await _organizationService.GetById(OrganizationId);
        if (org == null)
            return NotFound();
        List<VesselVisitNotificationResponseDTO> orgVesselNotifications = new List<VesselVisitNotificationResponseDTO>();
        foreach (var representative in org.Representatives)
        {
            foreach (var notification in await _service.GetByRepresentativeId(representative.Id))
            {
                orgVesselNotifications.Add(notification);
            }
        }

        if (sort.Equals("vessel"))
        {
            orgVesselNotifications = orgVesselNotifications.OrderByDescending(o => o.VesselId).ToList();
        } else if (sort.Equals("status"))
        {
            orgVesselNotifications = orgVesselNotifications.OrderByDescending(o => o.Status).ToList();
        } else if (sort.Equals("representative"))
        {
            orgVesselNotifications = orgVesselNotifications.OrderByDescending(o => o.RepresentativeId).ToList();
        } else if (sort.Equals("status"))
        {
            orgVesselNotifications = orgVesselNotifications.OrderByDescending(o => o.UpdatedAt).ToList();
        }
        return Ok(orgVesselNotifications);
    }

    [HttpPatch("{id}/approve")]
    [Authorize(Policy = "PortAuthorityOrAdmin")]
    public async Task<ActionResult<VesselVisitNotificationResponseDTO>> Approve(int id, [FromBody] ApproveRequestDto req)
    {
        try
        {
            var result = await _service.ApproveNotification(id, req.OfficerId);
            return result == null ? NotFound() : Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Approve failed for {Id}", id);
            return BadRequest(ex.Message);
        }
    }

    [HttpPatch("{id}/reject")]
    [Authorize(Policy = "PortAuthorityOrAdmin")]
    public async Task<ActionResult<VesselVisitNotificationResponseDTO>> Reject(int id, [FromBody] RejectRequestDto req)
    {
        try
        {
            var result = await _service.RejectNotification(id, req.OfficerId, req.Reason);
            return result == null ? NotFound() : Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Reject failed for {Id}", id);
            return BadRequest(ex.Message);
        }
    }
    [HttpPatch("{id}/submit")]
    [Authorize(Policy = "ShippingAgentOrAdmin")]
    public async Task<ActionResult<VesselVisitNotificationResponseDTO>> Submit(int id)
    {
        try
        {
            var result = await _service.SubmitNotification(id);
            return result == null ? NotFound() : Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Submit failed for {Id}", id);
            return BadRequest(ex.Message);
        }
    }

    [HttpPatch("{id}/withdraw")]
    [Authorize(Policy = "ShippingAgentOrAdmin")]
    public async Task<ActionResult<VesselVisitNotificationResponseDTO>> Withdraw(int id)
    {
        try
        {
            var result = await _service.WithdrawNotification(id);
            return result == null ? NotFound() : Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Withdraw failed for {Id}", id);
            return BadRequest(ex.Message);
        }
    }

    [HttpPatch("{id}/resume")]
    [Authorize(Policy = "ShippingAgentOrAdmin")]
    public async Task<ActionResult<VesselVisitNotificationResponseDTO>> Resume(int id)
    {
        try
        {
            var result = await _service.ResumeNotification(id);
            return result == null ? NotFound() : Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Resume failed for {Id}", id);
            return BadRequest(ex.Message);
        }
    }

    [HttpPatch("{id}/rebalance-dock")]
    [Authorize(Policy = "PortAuthorityOrAdmin")]
    public async Task<ActionResult<VesselVisitNotificationResponseDTO>> RebalanceDock(int id, [FromBody] int newDockId)
    {
        try
        {
            var dto = new UpdateVesselVisitNotificationDTO { PreferredDockId = newDockId };
            var result = await _service.UpdateNotification(id, dto);
            return result == null ? NotFound() : Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    public class ApproveRequestDto { public long OfficerId { get; set; } }

    public class RejectRequestDto { public long OfficerId { get; set; } public string Reason { get; set; } = string.Empty; }

    private sealed class OperationPlanDeleteResponse
    {
        public string? Message { get; set; }
        public int DeletedCount { get; set; }
        public List<string> PlanIds { get; set; } = new();
    }

    private async Task<OperationPlanDeleteResponse> DeleteOperationPlansForVvn(int vvnId)
    {
        var baseUrl = _configuration["OemApi:BaseUrl"]
                      ?? _configuration["OEM_API_URL"];

        if (string.IsNullOrWhiteSpace(baseUrl))
        {
            throw new InvalidOperationException("OEM API base URL is not configured.");
        }

        var url = $"{baseUrl.TrimEnd('/')}/api/operation-plans/by-vvn/{vvnId}";
        using var request = new HttpRequestMessage(HttpMethod.Delete, url);

        if (Request.Headers.TryGetValue("Authorization", out var authHeader) && !string.IsNullOrWhiteSpace(authHeader))
        {
            request.Headers.TryAddWithoutValidation("Authorization", authHeader.ToString());
        }

        var client = _httpClientFactory.CreateClient();
        using var response = await client.SendAsync(request);
        var payload = await response.Content.ReadAsStringAsync();

        if (!response.IsSuccessStatusCode)
        {
            var errorMessage = TryExtractMessage(payload) ?? $"OEM API returned {response.StatusCode}";
            throw new HttpRequestException(errorMessage);
        }

        if (string.IsNullOrWhiteSpace(payload))
        {
            return new OperationPlanDeleteResponse();
        }

        return JsonSerializer.Deserialize<OperationPlanDeleteResponse>(payload, new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        }) ?? new OperationPlanDeleteResponse();
    }

    private static string? TryExtractMessage(string payload)
    {
        if (string.IsNullOrWhiteSpace(payload)) return null;
        try
        {
            using var doc = JsonDocument.Parse(payload);
            if (doc.RootElement.TryGetProperty("message", out var msg))
            {
                return msg.GetString();
            }
        }
        catch
        {
            // ignore parse errors
        }

        return null;
    }
}
