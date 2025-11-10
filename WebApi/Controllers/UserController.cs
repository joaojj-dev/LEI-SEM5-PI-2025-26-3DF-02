using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Application.Services.User;
using Application.DTO;

namespace WebApi.Controllers;

/// <summary>
/// US 3.2.5: Admin management of users
/// </summary>
[Route("api/user")]
[ApiController]
//[Authorize] // Require authentication
public class UserController : ControllerBase
{
    private readonly IUserService _userService;
    private readonly ILogger<UserController> _logger;

    public UserController(IUserService userService, ILogger<UserController> logger)
    {
        _userService = userService;
        _logger = logger;
    }

    /// <summary>
    /// US 3.2.2: Get current user's role (called by frontend after login)
    /// </summary>
    [HttpGet("role")]
    public async Task<ActionResult<UserRoleDTO>> GetUserRole()
    {
        try
        {
            // Log incoming claims for diagnostic purposes
            try
            {
                var claimsSummary = User.Claims.Select(c => new { c.Type, c.Value }).ToList();
                _logger.LogDebug("Incoming JWT claims: {Claims}", System.Text.Json.JsonSerializer.Serialize(claimsSummary));
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to serialize incoming claims for logging");
            }

            var externalId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value 
                           ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrWhiteSpace(externalId))
            {
                _logger.LogWarning("Token does not contain valid user identifier (NameIdentifier/sub missing). Claims: {Claims}",
                    User.Claims.Select(c => new { c.Type, c.Value }).ToList());
                return Unauthorized(new { message = "Invalid token: missing user identifier" });
            }

            var userRole = await _userService.GetUserRoleByExternalIdAsync(externalId);

            if (userRole == null || !userRole.IsActive)
            {
                _logger.LogWarning("User {ExternalId} has no active role", externalId);
                return StatusCode(403, new { message = "Access denied: User has no assigned role" });
            }

            return Ok(userRole);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving user role");
            return StatusCode(500, new { message = "An error occurred" });
        }
    }

    /// <summary>
    /// US 3.2.5: Get all users (Admin only)
    /// </summary>
    [HttpGet]
    //[Authorize(Policy = "AdminOnly")] // TODO: Uncomment when auth is enabled
    public async Task<ActionResult<IEnumerable<UserRoleDTO>>> GetAllUsers()
    {
        try
        {
            _logger.LogInformation("Admin fetching all users");
            
            var users = await _userService.GetAllUsersAsync();
            return Ok(users);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching all users");
            return StatusCode(500, new { message = "An error occurred" });
        }
    }

    /// <summary>
    /// US 3.2.5: Create new user (Admin only)
    /// </summary>
    [HttpPost]
    //[Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult<UserRoleDTO>> CreateUser([FromBody] CreateUserDTO dto)
    {
        try
        {
            if (dto == null)
                return BadRequest(new { message = "Invalid user data" });

            var userRole = await _userService.CreateUserAsync(dto);
            return CreatedAtAction(nameof(GetUserById), new { externalId = userRole.ExternalId }, userRole);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "User already exists");
            return Conflict(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating user");
            return StatusCode(500, new { message = "An error occurred" });
        }
    }

    /// <summary>
    /// US 3.2.5: Get user by external ID (Admin only)
    /// </summary>
    [HttpGet("{externalId}")]
    //[Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult<UserRoleDTO>> GetUserById(string externalId)
    {
        try
        {
            var user = await _userService.GetUserRoleByExternalIdAsync(externalId);
            if (user == null)
                return NotFound(new { message = "User not found" });

            return Ok(user);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching user");
            return StatusCode(500, new { message = "An error occurred" });
        }
    }

    /// <summary>
    /// US 3.2.5: Update user role (Admin only)
    /// </summary>
    [HttpPut("{externalId}/role")]
    //[Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult<UserRoleDTO>> UpdateUserRole(string externalId, [FromBody] UpdateUserRoleDTO dto)
    {
        try
        {
            var userRole = await _userService.UpdateUserRoleAsync(externalId, dto.Role);
            return Ok(userRole);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "User not found");
            return NotFound(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning(ex, "Invalid role");
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating user role");
            return StatusCode(500, new { message = "An error occurred" });
        }
    }

    /// <summary>
    /// US 3.2.5: Deactivate user (Admin only)
    /// </summary>
    [HttpPatch("{externalId}/deactivate")]
    //[Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult> DeactivateUser(string externalId)
    {
        try
        {
            await _userService.DeactivateUserAsync(externalId);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "User not found");
            return NotFound(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deactivating user");
            return StatusCode(500, new { message = "An error occurred" });
        }
    }

    /// <summary>
    /// US 3.2.5: Reactivate user (Admin only)
    /// </summary>
    [HttpPatch("{externalId}/activate")]
    //[Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult> ActivateUser(string externalId)
    {
        try
        {
            await _userService.ActivateUserAsync(externalId);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "User not found");
            return NotFound(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error activating user");
            return StatusCode(500, new { message = "An error occurred" });
        }
    }
}