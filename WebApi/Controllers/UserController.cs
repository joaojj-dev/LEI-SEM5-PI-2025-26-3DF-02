/*using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Application.Services.User;
using Application.DTO;

namespace WebApi.Controllers;

/// <summary>
/// Controller for user authentication and authorization.
/// Implements US 3.2.1 and US 3.2.2.
/// </summary>
[Route("api/[controller]")]
[ApiController]
public class UserController : ControllerBase
{
    private readonly IUserService _userService;
    private readonly ILogger<UserController> _logger;

    public UserController(IUserService userService, ILogger<UserController> logger)
    {
        _userService = userService ?? throw new ArgumentNullException(nameof(userService));
        _logger = logger ?? throw new ArgumentNullException(nameof(logger));
    }

    /// <summary>
    /// US 3.2.2: Get user's internal role and permissions after IAM authentication.
    /// The SPA calls this endpoint after successful Keycloak login.
    /// </summary>
    /// <returns>UserRoleDTO with role and permissions</returns>
    [HttpGet("role")]
    [Authorize] // US 3.2.1: Requires valid JWT token from Keycloak
    public async Task<ActionResult<UserRoleDTO>> GetUserRole()
    {
        try
        {
            // Extract external ID from JWT token (Keycloak's "sub" claim)
            var externalId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value 
                           ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrWhiteSpace(externalId))
            {
                _logger.LogWarning("Token does not contain valid user identifier (sub claim)");
                return Unauthorized(new { message = "Invalid token: missing user identifier" });
            }

            _logger.LogInformation("Fetching role for user with external ID: {ExternalId}", externalId);

            var userRole = await _userService.GetUserRoleByExternalIdAsync(externalId);

            // US 3.2.2 Acceptance Criteria: If no role or inactive, deny access
            if (userRole == null)
            {
                _logger.LogWarning("User {ExternalId} has no assigned role or is inactive", externalId);
                return StatusCode(403, new 
                { 
                    message = "Access denied: User has no assigned role or role is inactive. Please contact an administrator." 
                });
            }

            if (!userRole.IsActive)
            {
                _logger.LogWarning("User {ExternalId} role is inactive", externalId);
                return StatusCode(403, new 
                { 
                    message = "Access denied: User role is inactive. Please contact an administrator." 
                });
            }

            _logger.LogInformation("User {ExternalId} has role: {Role}", externalId, userRole.Role);
            return Ok(userRole);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving user role");
            return StatusCode(500, new { message = "An error occurred while retrieving user role" });
        }
    }

    /// <summary>
    /// Create a new user (Admin only).
    /// Used to assign internal roles to users who have authenticated via Keycloak.
    /// </summary>
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<UserRoleDTO>> CreateUser([FromBody] CreateUserDTO createUserDto)
    {
        try
        {
            if (createUserDto == null)
                return BadRequest(new { message = "Invalid user data" });

            var userRole = await _userService.CreateUserAsync(createUserDto);
            return CreatedAtAction(nameof(GetUserRole), new { id = userRole.UserId }, userRole);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to create user");
            return Conflict(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating user");
            return StatusCode(500, new { message = "An error occurred while creating user" });
        }
    }

    /// <summary>
    /// Update user's role (Admin only).
    /// </summary>
    [HttpPut("{externalId}/role")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<UserRoleDTO>> UpdateUserRole(string externalId, [FromBody] string newRole)
    {
        try
        {
            var userRole = await _userService.UpdateUserRoleAsync(externalId, newRole);
            return Ok(userRole);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to update user role");
            return NotFound(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning(ex, "Invalid role value");
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating user role");
            return StatusCode(500, new { message = "An error occurred while updating user role" });
        }
    }

    /// <summary>
    /// Deactivate a user (Admin only).
    /// </summary>
    [HttpPatch("{externalId}/deactivate")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> DeactivateUser(string externalId)
    {
        try
        {
            await _userService.DeactivateUserAsync(externalId);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to deactivate user");
            return NotFound(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deactivating user");
            return StatusCode(500, new { message = "An error occurred while deactivating user" });
        }
    }

    /// <summary>
    /// Activate a user (Admin only).
    /// </summary>
    [HttpPatch("{externalId}/activate")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> ActivateUser(string externalId)
    {
        try
        {
            await _userService.ActivateUserAsync(externalId);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to activate user");
            return NotFound(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error activating user");
            return StatusCode(500, new { message = "An error occurred while activating user" });
        }
    }
}
*/