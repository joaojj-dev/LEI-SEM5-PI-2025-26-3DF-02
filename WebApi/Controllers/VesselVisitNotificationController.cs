using Application.DTO.Organization;
using Application.DTOs.VesselVisitNotification;
using Application.IService;
using Application.Services.Organization;
using Domain.Model.VesselVisitNotification;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

[ApiController]
[Route("api/VesselVisitNotification")]
[Authorize]
public class VesselVisitNotificationController : ControllerBase
{
    private readonly IVesselVisitNotificationService _service;
    private readonly IOrganizationService _organizationService;
    private readonly ILogger<VesselVisitNotificationController> _logger;

    public VesselVisitNotificationController(IVesselVisitNotificationService service, IOrganizationService organizationService, ILogger<VesselVisitNotificationController> logger)
    {
        _service = service;
        _organizationService = organizationService;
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
        var success = await _service.DeleteNotification(id);
        return success ? NoContent() : NotFound();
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

    public class ApproveRequestDto { public long OfficerId { get; set; } }

    public class RejectRequestDto { public long OfficerId { get; set; } public string Reason { get; set; } = string.Empty; }
}
