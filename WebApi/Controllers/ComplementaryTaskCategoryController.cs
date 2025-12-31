using Application.DTO.ComplementaryTaskCategory;
using Application.Services.ComplementaryTaskCategory;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

[Route("api/[controller]")]
[ApiController]
public class ComplementaryTaskCategoryController : ControllerBase
{
    private readonly IComplementaryTaskCategoryService _service;

    public ComplementaryTaskCategoryController(IComplementaryTaskCategoryService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ComplementaryTaskCategoryDto>>> GetAll()
    {
        var categories = await _service.GetAllAsync();
        return Ok(categories);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ComplementaryTaskCategoryDto>> GetById(int id)
    {
        var category = await _service.GetByIdAsync(id);
        if (category == null) return NotFound();
        return Ok(category);
    }

    [HttpPost]
    public async Task<ActionResult<ComplementaryTaskCategoryDto>> Create(CreateComplementaryTaskCategoryDto dto)
    {
        try
        {
            var createdCategory = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = createdCategory.Id }, createdCategory);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<ComplementaryTaskCategoryDto>> Update(int id, CreateComplementaryTaskCategoryDto dto)
    {
        try
        {
            var updatedCategory = await _service.UpdateAsync(id, dto);
            if (updatedCategory == null) return NotFound();
            return Ok(updatedCategory);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        var deleted = await _service.DeleteAsync(id);
        if (!deleted) return NotFound();
        return NoContent();
    }
}

