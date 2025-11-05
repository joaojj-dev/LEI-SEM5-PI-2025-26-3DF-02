using Application.DTO.Organization;
using Application.DTOs.VesselVisitNotification;
using Application.IService;
using Application.Services.Organization;
using Domain.Model.Organization;
using Domain.Model.VesselVisitNotification;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

[ApiController]
[Route("api/VesselVisitNotification")]
public class VesselVisitNotificationController : ControllerBase
{
    private readonly IVesselVisitNotificationService _service;
    private readonly IOrganizationService _organizationService;

    public VesselVisitNotificationController(IVesselVisitNotificationService service, IOrganizationService organizationService)
    {
        _service = service;
        _organizationService = organizationService;
    }

    [HttpPost]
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
    public async Task<ActionResult<VesselVisitNotificationResponseDTO>> Update(int id, [FromBody] UpdateVesselVisitNotificationDTO dto)
    {
        var result = await _service.UpdateNotification(id, dto);
        return result == null ? NotFound() : Ok(result);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        var success = await _service.DeleteNotification(id);
        return success ? NoContent() : NotFound();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<VesselVisitNotificationResponseDTO>> GetById(int id)
    {
        var result = await _service.GetById(id);
        return result == null ? NotFound() : Ok(result);
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<VesselVisitNotificationResponseDTO>>> GetAll()
    {
        var result = await _service.GetAll();
        return Ok(result);
    }

    [HttpGet("status/{status}")]
    public async Task<ActionResult<IEnumerable<VesselVisitNotificationResponseDTO>>> GetByStatus(NotificationStatus status)
    {
        var result = await _service.GetByStatus(status);
        return Ok(result);
    }

    [HttpGet("vessel/{vesselId}")]
    public async Task<ActionResult<IEnumerable<VesselVisitNotificationResponseDTO>>> GetByVesselId(int vesselId)
    {
        var result = await _service.GetByVesselId(vesselId);
        return Ok(result);
    }

    [HttpGet("representative/{representativeId}")]
    public async Task<ActionResult<IEnumerable<VesselVisitNotificationResponseDTO>>> GetByRepresentativeId(long representativeId)
    {
        var result = await _service.GetByRepresentativeId(representativeId);
        return Ok(result);
    }
    
    [HttpGet("Organization/{OrganizationId}")]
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
    public async Task<ActionResult<VesselVisitNotificationResponseDTO>> Approve(int id, [FromBody] ApproveRequestDto req)
    {
        try
        {
            var result = await _service.ApproveNotification(id, req.OfficerId);
            return result == null ? NotFound() : Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPatch("{id}/reject")]
    public async Task<ActionResult<VesselVisitNotificationResponseDTO>> Reject(int id, [FromBody] RejectRequestDto req)
    {
        try
        {
            var result = await _service.RejectNotification(id, req.OfficerId, req.Reason);
            return result == null ? NotFound() : Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }
    [HttpPatch("{id}/submit")]
    public async Task<ActionResult<VesselVisitNotificationResponseDTO>> Submit(int id)
    {
        try
        {
            var result = await _service.SubmitNotification(id);
            return result == null ? NotFound() : Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPatch("{id}/withdraw")]
    public async Task<ActionResult<VesselVisitNotificationResponseDTO>> Withdraw(int id)
    {
        try
        {
            var result = await _service.WithdrawNotification(id);
            return result == null ? NotFound() : Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPatch("{id}/resume")]
    public async Task<ActionResult<VesselVisitNotificationResponseDTO>> Resume(int id)
    {
        try
        {
            var result = await _service.ResumeNotification(id);
            return result == null ? NotFound() : Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }
    public class ApproveRequestDto { public long OfficerId { get; set; } }

    public class RejectRequestDto { public long OfficerId { get; set; } public string Reason { get; set; } = string.Empty; }
}