using Application.DTO.Dock;
using Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

/// <summary>
/// US 3.2.4: Dock management with RBAC
/// </summary>
[Route("api/dock")]
[ApiController]
public class DockController : ControllerBase
{
    private readonly IDockService _dockService;
    private readonly ILogger<DockController> _logger;

    public DockController(IDockService dockService, ILogger<DockController> logger)
    {
        _dockService = dockService;
        _logger = logger;
    }

    /// <summary>
    /// Create dock - Admin or Manager
    /// </summary>
    [HttpPost]
    //[Authorize(Policy = "AdminManager")]
    public async Task<IActionResult> CreateDock([FromBody] CreateDockDto createDockDto)
    {
        _logger.LogInformation("Creating new dock");

        try
        {
            var dock = await _dockService.RegisterDockAsync(
                createDockDto.Name,
                createDockDto.Location,
                createDockDto.Length,
                createDockDto.Depth,
                createDockDto.MaxDraft,
                createDockDto.AllowedVesselTypeNames);

            var result = new {
                id = dock.Id.Value,
                name = dock.Name.Name,
                location = dock.Location.Location,
                length = dock.Length.Length,
                depth = dock.Depth.Depth,
                maxDraft = dock.MaxDraft.MaxDraft,
                allowedVesselTypeNames = dock.AllowedVesselTypes.AllowedTypes.Select(vt => vt.Name.Value).ToList(),
                createdTime = dock.CreatedTime.CreatedTime,
                updatedTime = dock.UpdatedTime.UpdatedTime,
                message = "Dock created successfully"
            };

            return CreatedAtAction(nameof(GetDockById), new { id = dock.Id.Value }, result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating dock");
            return BadRequest(new { error = "An error occurred while creating dock", details = ex.Message });
        }
    }

    /// <summary>
    /// Get all docks - Accessible by all authenticated users
    /// </summary>
    [HttpGet]
    //[Authorize(Policy = "AdminManagerEmployeeViewer")]
    public async Task<ActionResult> GetAllDocks()
    {
        try
        {
            var docks = await _dockService.GetAllDocksAsync();
            var result = docks.Select(dock => new {
                id = dock.Id.Value,
                name = dock.Name.Name,
                location = dock.Location.Location,
                length = dock.Length.Length,
                depth = dock.Depth.Depth,
                maxDraft = dock.MaxDraft.MaxDraft,
                allowedVesselTypeNames = dock.AllowedVesselTypes.AllowedTypes.Select(vt => vt.Name.Value).ToList(),
                createdTime = dock.CreatedTime.CreatedTime,
                updatedTime = dock.UpdatedTime.UpdatedTime
            });
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving docks");
            return BadRequest(new { error = "An error occurred while retrieving docks", details = ex.Message });
        }
    }

    /// <summary>
    /// Get dock by ID - Accessible by all authenticated users
    /// </summary>
    [HttpGet("{id:int}")]
    //[Authorize(Policy = "AdminManagerEmployeeViewer")]
    public async Task<ActionResult> GetDockById(int id)
    {
        try
        {
            var dock = await _dockService.GetDockByIdAsync(id);
            if (dock == null)
            {
                return NotFound($"Dock with ID {id} not found");
            }
            
            var result = new {
                id = dock.Id.Value,
                name = dock.Name.Name,
                location = dock.Location.Location,
                length = dock.Length.Length,
                depth = dock.Depth.Depth,
                maxDraft = dock.MaxDraft.MaxDraft,
                allowedVesselTypeNames = dock.AllowedVesselTypes.AllowedTypes.Select(vt => vt.Name.Value).ToList(),
                createdTime = dock.CreatedTime.CreatedTime,
                updatedTime = dock.UpdatedTime.UpdatedTime
            };
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving dock {Id}", id);
            return BadRequest(new { error = "An error occurred while retrieving dock", details = ex.Message });
        }
    }

    // Updates an existing dock
    [HttpPut("{id:int}")]
    //[Authorize(Policy = "AdminManager")]
    public async Task<IActionResult> UpdateDock(int id, [FromBody] UpdateDockDto updateDockDto)
    {
        try
        {
            var updatedDock = await _dockService.UpdateDockAsync(
                id,
                updateDockDto.Name,
                updateDockDto.Location,
                updateDockDto.Length,
                updateDockDto.Depth,
                updateDockDto.MaxDraft,
                updateDockDto.AllowedVesselTypeNames);

            var result = new {
                id = updatedDock.Id.Value,
                name = updatedDock.Name.Name,
                location = updatedDock.Location.Location,
                length = updatedDock.Length.Length,
                depth = updatedDock.Depth.Depth,
                maxDraft = updatedDock.MaxDraft.MaxDraft,
                allowedVesselTypeNames = updatedDock.AllowedVesselTypes.AllowedTypes.Select(vt => vt.Name.Value).ToList(),
                createdTime = updatedDock.CreatedTime.CreatedTime,
                updatedTime = updatedDock.UpdatedTime.UpdatedTime
            };
            return Ok(result);
        }
        catch (KeyNotFoundException)
        {
            return NotFound($"Dock with ID {id} not found");
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating dock {Id}", id);
            return BadRequest(new { error = "An error occurred while updating dock", details = ex.Message });
        }
    }

    // Removes a dock from the system
    [HttpDelete("{id:int}")]
    //[Authorize(Policy = "AdminManager")]
    public async Task<IActionResult> DeleteDock(int id)
    {
        try
        {
            var success = await _dockService.DeleteDockAsync(id);
            if (!success)
            {
                return NotFound($"Dock with ID {id} not found");
            }

            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting dock {Id}", id);
            return BadRequest(new { error = "An error occurred while deleting dock", details = ex.Message });
        }
    }

    // Searches docks by name, vessel type or location
    [HttpGet("search")]
    //[Authorize(Policy = "AdminManagerEmployeeViewer")]
    public async Task<ActionResult> SearchDocks(
        [FromQuery] string? name = null,
        [FromQuery] string? location = null,
        [FromQuery] string? vesselTypeName = null)
    {
        try
        {
            var docks = await _dockService.SearchDocksAsync(name, vesselTypeName, location);
            var result = docks.Select(dock => new {
                id = dock.Id.Value,
                name = dock.Name.Name,
                location = dock.Location.Location,
                length = dock.Length.Length,
                depth = dock.Depth.Depth,
                maxDraft = dock.MaxDraft.MaxDraft,
                allowedVesselTypeNames = dock.AllowedVesselTypes.AllowedTypes.Select(vt => vt.Name.Value).ToList(),
                createdTime = dock.CreatedTime.CreatedTime,
                updatedTime = dock.UpdatedTime.UpdatedTime
            });
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error searching docks");
            return BadRequest(new { error = "An error occurred while searching docks", details = ex.Message });
        }
    }
}
