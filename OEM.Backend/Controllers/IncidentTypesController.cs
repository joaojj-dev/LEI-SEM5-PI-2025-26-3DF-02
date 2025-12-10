using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OEM.Backend.Models;
using OEM.Backend.Services;

namespace OEM.Backend.Controllers;

[ApiController]
[Route("api/incident-types")]
public class IncidentTypesController : ControllerBase
{
    private readonly IEntityStore<IncidentType> _store;

    public IncidentTypesController(IEntityStore<IncidentType> store)
    {
        _store = store;
    }

    [HttpGet]
    [Authorize(Policy = "Operations.Read")]
    public ActionResult<IEnumerable<IncidentType>> GetAll(
        [FromQuery] Guid? parentId,
        [FromQuery] bool rootsOnly = false)
    {
        var items = _store.GetAll();

        if (rootsOnly)
        {
            items = items.Where(t => t.ParentIncidentTypeId == null);
        }
        else if (parentId.HasValue)
        {
            items = items.Where(t => t.ParentIncidentTypeId == parentId);
        }

        return Ok(items.OrderBy(t => t.Name));
    }

    [HttpGet("{id:guid}")]
    [Authorize(Policy = "Operations.Read")]
    public ActionResult<IncidentType> GetById(Guid id)
    {
        var entity = _store.Get(id);
        return entity is null ? NotFound() : Ok(entity);
    }

    [HttpPost]
    [Authorize(Policy = "Operations.Write")]
    public ActionResult<IncidentType> Create([FromBody] IncidentTypeRequest request)
    {
        var duplicateCode = _store.GetAll()
            .FirstOrDefault(t => t.Code.Equals(request.Code.Trim(), StringComparison.OrdinalIgnoreCase));
        if (duplicateCode != null)
        {
            ModelState.AddModelError(nameof(request.Code), "Code must be unique.");
            return ValidationProblem(ModelState);
        }

        if (request.ParentIncidentTypeId.HasValue &&
            _store.Get(request.ParentIncidentTypeId.Value) is null)
        {
            ModelState.AddModelError(nameof(request.ParentIncidentTypeId), "Parent incident type not found.");
            return ValidationProblem(ModelState);
        }

        var entity = new IncidentType
        {
            Code = request.Code.Trim(),
            Name = request.Name.Trim(),
            Severity = request.Severity?.Trim() ?? "Info",
            Description = request.Description,
            ParentIncidentTypeId = request.ParentIncidentTypeId
        };

        _store.Add(entity);
        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, entity);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Policy = "Operations.Write")]
    public IActionResult Update(Guid id, [FromBody] IncidentTypeUpdateRequest request)
    {
        var existing = _store.Get(id);
        if (existing is null) return NotFound();

        if (request.ParentIncidentTypeId.HasValue && request.ParentIncidentTypeId.Value == id)
        {
            ModelState.AddModelError(nameof(request.ParentIncidentTypeId), "Incident type cannot be its own parent.");
            return ValidationProblem(ModelState);
        }

        if (request.ParentIncidentTypeId.HasValue &&
            _store.Get(request.ParentIncidentTypeId.Value) is null)
        {
            ModelState.AddModelError(nameof(request.ParentIncidentTypeId), "Parent incident type not found.");
            return ValidationProblem(ModelState);
        }

        if (!string.IsNullOrWhiteSpace(request.Code))
        {
            var duplicateCode = _store.GetAll()
                .FirstOrDefault(t => t.Code.Equals(request.Code.Trim(), StringComparison.OrdinalIgnoreCase) && t.Id != id);
            if (duplicateCode != null)
            {
                ModelState.AddModelError(nameof(request.Code), "Code must be unique.");
                return ValidationProblem(ModelState);
            }
        }

        existing.Code = request.Code?.Trim() ?? existing.Code;
        existing.Name = request.Name?.Trim() ?? existing.Name;
        existing.Severity = request.Severity?.Trim() ?? existing.Severity;
        existing.Description = request.Description ?? existing.Description;
        existing.ParentIncidentTypeId = request.ParentIncidentTypeId ?? existing.ParentIncidentTypeId;

        _store.Update(id, existing);
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Policy = "Operations.Write")]
    public IActionResult Delete(Guid id)
    {
        var deleted = _store.Delete(id);
        return deleted ? NoContent() : NotFound();
    }
}
