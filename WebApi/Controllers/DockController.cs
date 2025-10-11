using Application.DTO.Dock;
using Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

[Route("api/dock")]
[ApiController]
public class DockController : ControllerBase
{
    private readonly IDockService _dockService;

    public DockController(IDockService dockService)
    {
        _dockService = dockService;
    }

    /// <summary>
    /// Registra um novo dock no sistema
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> CreateDock([FromBody] CreateDockDto createDockDto)
    {
        try
        {
            var dock = await _dockService.RegisterDockAsync(
                createDockDto.Name,
                createDockDto.Location,
                createDockDto.Length,
                createDockDto.Depth,
                createDockDto.MaxDraft,
                createDockDto.AllowedVesselTypeIds);

            var result = new {
                id = dock.Id.Value,
                name = dock.Name.Name,
                location = dock.Location.Location,
                length = dock.Length.Length,
                depth = dock.Depth.Depth,
                maxDraft = dock.MaxDraft.MaxDraft,
                createdTime = dock.CreatedTime.CreatedTime,
                updatedTime = dock.UpdatedTime.UpdatedTime,
                message = "Dock created successfully"
            };

            return CreatedAtAction(nameof(GetDockById), new { id = dock.Id.Value }, result);
        }
        catch (Exception ex)
        {
            return BadRequest(new { error = "An error occurred while creating dock", details = ex.Message });
        }
    }

    /// <summary>
    /// Obtém todos os docks do sistema
    /// </summary>
    [HttpGet]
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
                createdTime = dock.CreatedTime.CreatedTime,
                updatedTime = dock.UpdatedTime.UpdatedTime
            });
            return Ok(result);
        }
        catch (Exception ex)
        {
            return BadRequest(new { error = "An error occurred while retrieving docks", details = ex.Message });
        }
    }

    /// <summary>
    /// Obtém um dock específico pelo ID
    /// </summary>
    [HttpGet("{id:int}")]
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
                createdTime = dock.CreatedTime.CreatedTime,
                updatedTime = dock.UpdatedTime.UpdatedTime
            };
            return Ok(result);
        }
        catch (Exception ex)
        {
            return BadRequest(new { error = "An error occurred while retrieving dock", details = ex.Message });
        }
    }

    /// <summary>
    /// Atualiza um dock existente
    /// </summary>
    [HttpPut("{id:int}")]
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
                updateDockDto.AllowedVesselTypeIds);

            var result = new {
                id = updatedDock.Id.Value,
                name = updatedDock.Name.Name,
                location = updatedDock.Location.Location,
                length = updatedDock.Length.Length,
                depth = updatedDock.Depth.Depth,
                maxDraft = updatedDock.MaxDraft.MaxDraft,
                createdTime = updatedDock.CreatedTime.CreatedTime,
                updatedTime = updatedDock.UpdatedTime.UpdatedTime
            };
            return Ok(result);
        }
        catch (ArgumentException)
        {
            return NotFound($"Dock with ID {id} not found");
        }
        catch (Exception ex)
        {
            return BadRequest(new { error = "An error occurred while updating dock", details = ex.Message });
        }
    }

    /// <summary>
    /// Remove um dock do sistema
    /// </summary>
    [HttpDelete("{id:int}")]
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
            return BadRequest(new { error = "An error occurred while deleting dock", details = ex.Message });
        }
    }

    /// <summary>
    /// Pesquisa docks por nome, tipo de embarcação ou localização
    /// </summary>
    [HttpGet("search")]
    public async Task<ActionResult> SearchDocks(
        [FromQuery] string? name = null,
        [FromQuery] string? location = null,
        [FromQuery] int? vesselTypeId = null)
    {
        try
        {
            var docks = await _dockService.SearchDocksAsync(name, vesselTypeId, location);
            var result = docks.Select(dock => new {
                id = dock.Id.Value,
                name = dock.Name.Name,
                location = dock.Location.Location,
                length = dock.Length.Length,
                depth = dock.Depth.Depth,
                maxDraft = dock.MaxDraft.MaxDraft,
                createdTime = dock.CreatedTime.CreatedTime,
                updatedTime = dock.UpdatedTime.UpdatedTime
            });
            return Ok(result);
        }
        catch (Exception ex)
        {
            return BadRequest(new { error = "An error occurred while searching docks", details = ex.Message });
        }
    }
}
