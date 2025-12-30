using Application.DTO.Privacy;
using Application.Services.Privacy;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace WebApi.Controllers;

[ApiController]
[Route("api/data-rights")]
public class DataRightsController : ControllerBase
{
    private readonly IDataRightsService _service;
    private readonly ILogger<DataRightsController> _logger;

    public DataRightsController(IDataRightsService service, ILogger<DataRightsController> logger)
    {
        _service = service;
        _logger = logger;
    }

    [HttpPost("request")]
    [Authorize]
    public async Task<ActionResult<DataRightsRequestDTO>> CreateRequest([FromBody] CreateDataRightsRequestDTO dto)
    {
        var userExternalId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? User.FindFirst("sub")?.Value;
        var email = User.FindFirst(ClaimTypes.Email)?.Value ?? User.FindFirst("email")?.Value;
        if (string.IsNullOrWhiteSpace(userExternalId) || string.IsNullOrWhiteSpace(email))
        {
            return Unauthorized(new { message = "Missing user identity" });
        }

        var request = await _service.CreateForUserAsync(userExternalId, email, dto);
        return Ok(request);
    }

    [HttpPost("non-user-request")]
    [AllowAnonymous]
    public async Task<ActionResult<DataRightsRequestDTO>> CreateNonUserRequest([FromBody] CreateDataRightsRequestDTO dto)
    {
        if (string.IsNullOrWhiteSpace(dto.ContactEmail))
        {
            return BadRequest(new { message = "ContactEmail is required for non-user requests" });
        }

        var request = await _service.CreateForNonUserAsync(dto);
        return Ok(request);
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<IEnumerable<DataRightsRequestDTO>>> GetMyRequests()
    {
        var userExternalId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? User.FindFirst("sub")?.Value;
        if (string.IsNullOrWhiteSpace(userExternalId)) return Unauthorized();

        var list = await _service.GetForUserAsync(userExternalId);
        return Ok(list);
    }

    [HttpGet("export")]
    [Authorize]
    public async Task<IActionResult> Export([FromQuery] string format = "json")
    {
        var userExternalId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? User.FindFirst("sub")?.Value;
        var email = User.FindFirst(ClaimTypes.Email)?.Value ?? User.FindFirst("email")?.Value;
        if (string.IsNullOrWhiteSpace(userExternalId) || string.IsNullOrWhiteSpace(email))
        {
            return Unauthorized(new { message = "Missing user identity" });
        }

        var export = await _service.ExportUserDataAsync(userExternalId, email, format);
        return File(export.content, export.contentType, export.fileName);
    }
}
