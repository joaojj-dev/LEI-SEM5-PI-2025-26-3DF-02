using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Linq;

namespace WebApi.Controllers;

[Route("api/user")]
[ApiController]
[Authorize]
public class DiagnosticsController : ControllerBase
{
    [HttpGet("claims")]
    public ActionResult<object> GetClaims()
    {
        try
        {
            var claims = User.Claims.Select(c => new { c.Type, c.Value }).ToList();
            var roles = claims
                .Where(c => c.Type == System.Security.Claims.ClaimTypes.Role || c.Type == "roles")
                .Select(c => c.Value)
                .ToList();
            var normalizedRoles = roles.Select(r => r.Replace("-", string.Empty).Replace("_", string.Empty).ToLowerInvariant()).ToList();
            return Ok(new { authenticated = User.Identity?.IsAuthenticated ?? false, roles, normalizedRoles, claims });
        }
        catch (System.Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }
}
