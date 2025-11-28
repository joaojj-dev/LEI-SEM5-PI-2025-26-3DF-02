using Application.DTO.VesselType;
using Application.Services.VesselType;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

[Route("api/vessel-type")]
[ApiController]
[Authorize] // fallback auth; method-level policies below
public class VesselTypeController(IVesselTypeService vesselTypeService) : ControllerBase
{
    [HttpGet]
    [Authorize(Policy = "AllRoles")]
    public async Task<ActionResult<IEnumerable<VesselTypeDto>>> GetVesselTypes()
    {
        var vesselTypes = await vesselTypeService.GetAllVesselTypes();
        return Ok(vesselTypes);
    }

    [HttpGet("{id}")]
    [Authorize(Policy = "AllRoles")]
    public async Task<ActionResult<VesselTypeDto>> GetVesselTypeById(int id)
    {
        var vesselType = await vesselTypeService.GetVesselTypeById(id);
        if (vesselType == null)
        {
            return NotFound($"Vessel type with ID {id} not found");
        }
        return Ok(vesselType);
    }

    [HttpGet("search")]
    [Authorize(Policy = "AllRoles")]
    public async Task<ActionResult<IEnumerable<VesselTypeDto>>> SearchVesselTypes([FromQuery] string? nameOrDescription)
    {
        var vesselTypes = await vesselTypeService.SearchVesselTypes(nameOrDescription);
        return Ok(vesselTypes);
    }

    [HttpPost]
    [Authorize(Policy = "PortAuthorityOrAdmin")]
    public async Task<ActionResult<VesselTypeDto>> CreateVesselType([FromBody] CreateVesselTypeDto createVesselTypeDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }
        
        var errorMessages = new List<string>();
        
        try
        {
            var vesselType = await vesselTypeService.CreateVesselType(createVesselTypeDto, errorMessages);
            if (vesselType == null)
            {
                return BadRequest(new { Errors = errorMessages });
            }

            return CreatedAtAction(nameof(GetVesselTypeById), new { id = vesselType.Id }, vesselType);
        }
        catch (Exception)
        {
            return BadRequest(new { Error = "An internal error occurred" });
        }
    }

    [HttpPut("update")]
    [Authorize(Policy = "PortAuthorityOrAdmin")]
    public async Task<IActionResult> UpdateVesselType(int id, [FromBody] UpdateVesselTypeDto updateVesselTypeDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var errorMessages = new List<string>();
        var success = await vesselTypeService.UpdateVesselType(id, updateVesselTypeDto, errorMessages);
        
        if (!success)
        {
            return BadRequest(new { Errors = errorMessages });
        }

        return NoContent();
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> DeleteVesselType(int id)
    {
        var errorMessages = new List<string>();
        var success = await vesselTypeService.DeleteVesselType(id, errorMessages);

        if (!success)
        {
            return errorMessages.Count == 0
                ? NotFound($"Vessel type with ID {id} not found")
                : BadRequest(new { Errors = errorMessages });
        }

        return NoContent();
    }
}
