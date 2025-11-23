using Application.DTO.Qualification;
using Application.Mappers;
using Application.Services.Qualification;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

[Route("api/qualifications")]
[ApiController]
[Authorize(Policy = "LogisticsOrAdmin")]
public class QualificationController(IQualificationService qualificationService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<QualificationDto>>> GetQualifications()
    {
        var items = await qualificationService.GetAllQualificationsAsync();
        return Ok(Application.Mappers.QualificationMapper.ToDto(items));
    }

    [HttpGet("{code}")]
    public async Task<ActionResult<QualificationDto>> GetQualificationByCode(string code)
    {
        var item = await qualificationService.GetQualificationByCodeAsync(code);
        if (item == null) return NotFound($"Qualification with code {code} not found");
        return Ok(Application.Mappers.QualificationMapper.ToDto(item));
    }

    [HttpGet("search")]
    public async Task<ActionResult<IEnumerable<QualificationDto>>> SearchQualifications([FromQuery] string? q)
    {
        var items = await qualificationService.SearchQualificationsAsync(q ?? string.Empty);
        return Ok(Application.Mappers.QualificationMapper.ToDto(items));
    }

    [HttpPost]
    public async Task<ActionResult<QualificationDto>> CreateQualification([FromBody] CreateQualificationDto createDto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        try
        {
            var created = await qualificationService.CreateQualificationAsync(createDto.Code, createDto.Name, createDto.Description);
            return CreatedAtAction(nameof(GetQualificationByCode), new { code = created.Code.Code }, Application.Mappers.QualificationMapper.ToDto(created));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { Error = ex.Message });
        }
        catch (Exception)
        {
            return BadRequest(new { Error = "Internal error" });
        }
    }

    [HttpPut("{code}")]
    public async Task<IActionResult> UpdateQualification(string code, [FromBody] UpdateQualificationDto updateDto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        try
        {
            await qualificationService.UpdateQualificationAsync(code, updateDto.Name, updateDto.Description);
            return NoContent();
        }
        catch (ArgumentException ex)
        {
            if (ex.Message.Contains("not found"))
                return NotFound(new { Error = ex.Message });
            return BadRequest(new { Error = ex.Message });
        }
    }

    [HttpDelete("{code}")]
    public async Task<IActionResult> DeleteQualification(string code)
    {
        var ok = await qualificationService.DeleteQualificationAsync(code);
        if (!ok) return NotFound();
        return NoContent();
    }
}
