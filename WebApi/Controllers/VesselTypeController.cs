using Application.DTO.VesselType;
using Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

[Route("api/vessel-type")]
[ApiController]
public class VesselTypeController(IVesselTypeService vesselTypeService, ILogger<VesselTypeController> logger) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<VesselTypeDto>>> GetVesselTypes()
    {
        logger.LogInformation("=== GetVesselTypes called ===");
        
        try
        {
            var vesselTypes = await vesselTypeService.GetAllVesselTypes();
            logger.LogInformation("Retrieved {Count} vessel types", vesselTypes?.Count() ?? 0);
            return Ok(vesselTypes);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Exception occurred during GetVesselTypes");
            return BadRequest(new { Error = "An error occurred while retrieving vessel types", Details = ex.Message });
        }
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
        logger.LogInformation("=== CreateVesselType called ===");
        logger.LogInformation("Request data: {@CreateVesselTypeDto}", createVesselTypeDto);
        
        // Log ModelState details
        if (!ModelState.IsValid)
        {
            logger.LogWarning("ModelState is invalid:");
            foreach (var modelError in ModelState)
            {
                logger.LogWarning("Key: {Key}, Errors: {Errors}", 
                    modelError.Key, 
                    string.Join(", ", modelError.Value.Errors.Select(e => e.ErrorMessage)));
            }
            return BadRequest(ModelState);
        }

        logger.LogInformation("ModelState is valid, proceeding to service call");
        
        var errorMessages = new List<string>();
        
        try
        {
            logger.LogInformation("Calling vesselTypeService.CreateVesselType");
            var vesselType = await vesselTypeService.CreateVesselType(createVesselTypeDto, errorMessages);
            
            logger.LogInformation("Service call completed. Result: {@VesselType}", vesselType);
            logger.LogInformation("Error messages: {@ErrorMessages}", errorMessages);
            
            if (vesselType == null)
            {
                logger.LogWarning("VesselType creation failed. Errors: {@ErrorMessages}", errorMessages);
                return BadRequest(new { Errors = errorMessages });
            }

            logger.LogInformation("VesselType created successfully with ID: {Id}", vesselType.Id);
            return CreatedAtAction(nameof(GetVesselTypeById), new { id = vesselType.Id }, vesselType);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Exception occurred during VesselType creation");
            return BadRequest(new { Error = "An internal error occurred", Details = ex.Message });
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