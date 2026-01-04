using Application.DTO.Privacy;
using Application.Services.Privacy;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;

namespace WebApi.Controllers;

[ApiController]
[Route("api/privacy-policy")]
public class PrivacyPolicyController : ControllerBase
{
    private readonly IPrivacyPolicyService _service;
    private readonly ILogger<PrivacyPolicyController> _logger;

    public PrivacyPolicyController(IPrivacyPolicyService service, ILogger<PrivacyPolicyController> logger)
    {
        _service = service;
        _logger = logger;
    }

    [HttpGet("current")]
    [AllowAnonymous]
    public async Task<ActionResult<PrivacyPolicyDTO>> GetCurrent()
    {
        var current = await _service.GetCurrentAsync();
        if (current == null) return NotFound();
        return Ok(current);
    }

    [HttpGet("history")]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<PrivacyPolicyDTO>>> GetHistory()
    {
        var history = await _service.GetHistoryAsync(false);
        return Ok(history);
    }

    [HttpGet("history/admin")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult<IEnumerable<PrivacyPolicyDTO>>> GetAdminHistory()
    {
        var history = await _service.GetHistoryAsync(true);
        return Ok(history);
    }

    [HttpPost("{id}/archive")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Archive(long id)
    {
        try
        {
            await _service.ArchiveAsync(id);
            return Ok(new { message = "Archived" });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Delete(long id)
    {
        try
        {
            await _service.DeleteAsync(id);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    public class PublishPolicyRequest
    {
        public string Version { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public string? Summary { get; set; }
    }

    [HttpPost]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult<PrivacyPolicyDTO>> Publish([FromBody] PublishPolicyRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Version) || string.IsNullOrWhiteSpace(request.Content))
        {
            return BadRequest(new { message = "Version and content are required" });
        }

        var creator = User.FindFirst(ClaimTypes.Email)?.Value ?? User.Identity?.Name;
        var policy = await _service.PublishAsync(request.Version, request.Content, request.Summary, creator);
        return CreatedAtAction(nameof(GetCurrent), new { id = policy.Id }, policy);
    }

    [HttpPost("pdf")]
    [Authorize(Policy = "AdminOnly")]
    [RequestSizeLimit(10 * 1024 * 1024)] // 10 MB
    public async Task<ActionResult<PrivacyPolicyDTO>> PublishPdf([FromForm] string version, [FromForm] string? summary, IFormFile file)
    {
        if (string.IsNullOrWhiteSpace(version))
            return BadRequest(new { message = "Version is required" });
        if (file == null || file.Length == 0)
            return BadRequest(new { message = "PDF file is required" });

        await using var ms = new MemoryStream();
        await file.CopyToAsync(ms);
        var creator = User.FindFirst(ClaimTypes.Email)?.Value ?? User.Identity?.Name;
        var policy = await _service.PublishAsync(version, string.Empty, summary, creator, file.FileName, file.ContentType, ms.ToArray());
        return CreatedAtAction(nameof(GetCurrent), new { id = policy.Id }, policy);
    }

    [HttpGet("status")]
    [Authorize]
    public async Task<ActionResult<PrivacyPolicyStatusDTO>> GetStatus()
    {
        var userExternalId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? User.FindFirst("sub")?.Value;
        var email = User.FindFirst(ClaimTypes.Email)?.Value ?? User.FindFirst("email")?.Value;
        if (string.IsNullOrWhiteSpace(userExternalId)) return Unauthorized();

        var status = await _service.GetStatusAsync(userExternalId, email);
        if (status == null) return NoContent();
        return Ok(status);
    }

    [HttpGet("current/pdf")]
    [AllowAnonymous]
    public async Task<IActionResult> GetCurrentPdf()
    {
        var pdf = await _service.GetCurrentPdfAsync();
        if (pdf == null) return NotFound();
        return File(pdf.Value.content, pdf.Value.contentType, pdf.Value.fileName);
    }

    [HttpGet("{id}/pdf")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> GetPdfById(long id)
    {
        var pdf = await _service.GetPdfByIdAsync(id);
        if (pdf == null) return NotFound();
        return File(pdf.Value.content, pdf.Value.contentType, pdf.Value.fileName);
    }

    [HttpPost("{id}/acknowledge")]
    [Authorize]
    public async Task<ActionResult> Acknowledge(long id)
    {
        var userExternalId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? User.FindFirst("sub")?.Value;
        var email = User.FindFirst(ClaimTypes.Email)?.Value ?? User.FindFirst("email")?.Value;
        if (string.IsNullOrWhiteSpace(userExternalId)) return Unauthorized();

        await _service.AcknowledgeAsync(id, userExternalId, email);
        return Ok(new { message = "Acknowledged" });
    }
}
