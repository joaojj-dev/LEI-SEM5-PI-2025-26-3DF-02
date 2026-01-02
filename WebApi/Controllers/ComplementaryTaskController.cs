using Application.DTO;
using Application.Services.ComplementaryTask;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Policy = "LogisticsOrAdmin")]
public class ComplementaryTaskController : ControllerBase
{
    private readonly IComplementaryTaskService _service;

    public ComplementaryTaskController(IComplementaryTaskService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ComplementaryTaskDTO>>> GetAll()
    {
        var tasks = await _service.GetAllAsync();
        return Ok(tasks);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ComplementaryTaskDTO>> GetById(Guid id)
    {
        var task = await _service.GetByIdAsync(id);
        if (task == null) return NotFound();
        return Ok(task);
    }

    [HttpGet("vessel-visit/{vesselVisitId}")]
    public async Task<ActionResult<IEnumerable<ComplementaryTaskDTO>>> GetByVesselVisitId(int vesselVisitId)
    {
        var tasks = await _service.GetByVesselVisitIdAsync(vesselVisitId);
        return Ok(tasks);
    }

    [HttpPost]
    public async Task<ActionResult<ComplementaryTaskDTO>> Create(CreateComplementaryTaskDTO dto)
    {
        try
        {
            var createdTask = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = createdTask.Id }, createdTask);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<ComplementaryTaskDTO>> Update(Guid id, UpdateComplementaryTaskDTO dto)
    {
        try
        {
            var updatedTask = await _service.UpdateAsync(id, dto);
            if (updatedTask == null) return NotFound();
            return Ok(updatedTask);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPatch("{id}/start")]
    public async Task<ActionResult<ComplementaryTaskDTO>> StartTask(Guid id)
    {
        try
        {
            var task = await _service.StartTaskAsync(id);
            if (task == null) return NotFound();
            return Ok(task);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPatch("{id}/complete")]
    public async Task<ActionResult<ComplementaryTaskDTO>> CompleteTask(Guid id, [FromBody] DateTime endTime)
    {
        try
        {
            var task = await _service.CompleteTaskAsync(id, endTime);
            if (task == null) return NotFound();
            return Ok(task);
        }
        catch (Exception ex) when (ex is InvalidOperationException || ex is ArgumentException)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPatch("{id}/cancel")]
    public async Task<ActionResult<ComplementaryTaskDTO>> CancelTask(Guid id)
    {
        try
        {
            var task = await _service.CancelTaskAsync(id);
            if (task == null) return NotFound();
            return Ok(task);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }
}

