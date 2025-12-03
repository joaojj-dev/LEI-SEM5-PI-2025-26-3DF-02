using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OEM.Backend.Models;
using OEM.Backend.Services;

namespace OEM.Backend.Controllers;

[ApiController]
[Route("api/complementary-task-categories")]
public class ComplementaryTaskCategoriesController : ControllerBase
{
    private readonly IEntityStore<ComplementaryTaskCategory> _store;

    public ComplementaryTaskCategoriesController(IEntityStore<ComplementaryTaskCategory> store)
    {
        _store = store;
    }

  [HttpGet]
  [Authorize(Policy = "Operations.Read")]
  public ActionResult<IEnumerable<ComplementaryTaskCategory>> GetAll() => Ok(_store.GetAll());

  [HttpGet("{id:guid}")]
  [Authorize(Policy = "Operations.Read")]
  public ActionResult<ComplementaryTaskCategory> GetById(Guid id)
  {
      var entity = _store.Get(id);
      return entity is null ? NotFound() : Ok(entity);
  }

  [HttpPost]
  [Authorize(Policy = "Operations.Write")]
  public ActionResult<ComplementaryTaskCategory> Create([FromBody] ComplementaryTaskCategoryRequest request)
  {
      var entity = new ComplementaryTaskCategory
        {
            Name = request.Name.Trim(),
            Description = request.Description
      };

      _store.Add(entity);
      return CreatedAtAction(nameof(GetById), new { id = entity.Id }, entity);
  }

    [HttpPut("{id:guid}")]
    [Authorize(Policy = "Operations.Write")]
    public IActionResult Update(Guid id, [FromBody] ComplementaryTaskCategoryUpdateRequest request)
    {
        var existing = _store.Get(id);
        if (existing is null) return NotFound();

        existing.Name = request.Name?.Trim() ?? existing.Name;
        existing.Description = request.Description ?? existing.Description;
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

[ApiController]
[Route("api/complementary-tasks")]
public class ComplementaryTasksController : ControllerBase
{
    private readonly IEntityStore<ComplementaryTask> _store;
    private readonly IEntityStore<ComplementaryTaskCategory> _categories;
    private readonly IEntityStore<VesselVisitExecution> _executions;

    public ComplementaryTasksController(
        IEntityStore<ComplementaryTask> store,
        IEntityStore<ComplementaryTaskCategory> categories,
        IEntityStore<VesselVisitExecution> executions)
    {
        _store = store;
        _categories = categories;
        _executions = executions;
    }

    [HttpGet]
    [Authorize(Policy = "Operations.Read")]
    public ActionResult<IEnumerable<ComplementaryTask>> GetAll() => Ok(_store.GetAll());

    [HttpGet("{id:guid}")]
    [Authorize(Policy = "Operations.Read")]
    public ActionResult<ComplementaryTask> GetById(Guid id)
    {
        var entity = _store.Get(id);
        return entity is null ? NotFound() : Ok(entity);
    }

    [HttpPost]
    [Authorize(Policy = "Operations.Write")]
    public ActionResult<ComplementaryTask> Create([FromBody] ComplementaryTaskRequest request)
    {
        if (_categories.Get(request.CategoryId) is null)
        {
            ModelState.AddModelError(nameof(request.CategoryId), "Task category not found.");
            return ValidationProblem(ModelState);
        }

        if (_executions.Get(request.VesselVisitExecutionId) is null)
        {
            ModelState.AddModelError(nameof(request.VesselVisitExecutionId), "Vessel visit execution not found.");
            return ValidationProblem(ModelState);
        }

        var entity = new ComplementaryTask
        {
            VesselVisitExecutionId = request.VesselVisitExecutionId,
            CategoryId = request.CategoryId,
            Title = request.Title.Trim(),
            Impact = request.Impact,
            StartTime = request.StartTime ?? DateTimeOffset.UtcNow,
            EndTime = request.EndTime,
            ResourcesUsed = request.ResourcesUsed
        };

        _store.Add(entity);
        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, entity);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Policy = "Operations.Write")]
    public IActionResult Update(Guid id, [FromBody] ComplementaryTaskUpdateRequest request)
    {
        var existing = _store.Get(id);
        if (existing is null) return NotFound();

        if (request.CategoryId.HasValue && _categories.Get(request.CategoryId.Value) is null)
        {
            ModelState.AddModelError(nameof(request.CategoryId), "Task category not found.");
            return ValidationProblem(ModelState);
        }

        if (request.VesselVisitExecutionId.HasValue && _executions.Get(request.VesselVisitExecutionId.Value) is null)
        {
            ModelState.AddModelError(nameof(request.VesselVisitExecutionId), "Vessel visit execution not found.");
            return ValidationProblem(ModelState);
        }

        existing.VesselVisitExecutionId = request.VesselVisitExecutionId ?? existing.VesselVisitExecutionId;
        existing.CategoryId = request.CategoryId ?? existing.CategoryId;
        existing.Title = request.Title?.Trim() ?? existing.Title;
        existing.Impact = request.Impact ?? existing.Impact;
        existing.StartTime = request.StartTime ?? existing.StartTime;
        existing.EndTime = request.EndTime ?? existing.EndTime;
        existing.ResourcesUsed = request.ResourcesUsed ?? existing.ResourcesUsed;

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

public class ComplementaryTaskCategoryRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}

public class ComplementaryTaskCategoryUpdateRequest
{
    public string? Name { get; set; }
    public string? Description { get; set; }
}

public class ComplementaryTaskRequest
{
    public Guid VesselVisitExecutionId { get; set; }
    public Guid CategoryId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Impact { get; set; }
    public DateTimeOffset? StartTime { get; set; }
    public DateTimeOffset? EndTime { get; set; }
    public string? ResourcesUsed { get; set; }
}

public class ComplementaryTaskUpdateRequest
{
    public Guid? VesselVisitExecutionId { get; set; }
    public Guid? CategoryId { get; set; }
    public string? Title { get; set; }
    public string? Impact { get; set; }
    public DateTimeOffset? StartTime { get; set; }
    public DateTimeOffset? EndTime { get; set; }
    public string? ResourcesUsed { get; set; }
}
