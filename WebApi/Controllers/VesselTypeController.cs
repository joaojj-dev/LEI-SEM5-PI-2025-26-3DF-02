using Application.DTO.VesselType;
using Application.Services.VesselType;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

[Route("api/vessel-type")]
[ApiController]
public class VesselTypeController(IVesselTypeService vesselTypeService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<VesselTypeDto>>> GetVesselTypes()
    {
        var vesselTypes = await vesselTypeService.GetAllVesselTypes();
        return Ok(vesselTypes);
    }

    [HttpGet("{id:int}")]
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
    public async Task<ActionResult<IEnumerable<VesselTypeDto>>> SearchVesselTypes([FromQuery] string? nameOrDescription)
    {
        var vesselTypes = await vesselTypeService.SearchVesselTypes(nameOrDescription);
        return Ok(vesselTypes);
    }

    [HttpPost]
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

    [HttpPut("{id:int}")]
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

    [HttpGet("exists")]
    public async Task<ActionResult<bool>> VesselTypeExists([FromQuery] string name, [FromQuery] string description)
    {
        if (string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(description))
        {
            return BadRequest("Name and description are required");
        }

        var exists = await vesselTypeService.VesselTypeExists(name, description);
        return Ok(exists);
    }
}