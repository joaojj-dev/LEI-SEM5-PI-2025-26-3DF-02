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
[Authorize] // Require authentication
public class UserController : ControllerBase
{
    private readonly IUserService _userService;
    private readonly ILogger<UserController> _logger;
    private readonly IConfiguration Configuration;
    private readonly IWebHostEnvironment _env;

    public UserController(IUserService userService, ILogger<UserController> logger, IConfiguration configuration)
    {
        _userService = userService;
        _logger = logger;
        Configuration = configuration;
    }

    /// <summary>
    /// US 3.2.2: Get current user's role (called by frontend after login)
    /// </summary>
    [HttpGet("role")]
    [Authorize]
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

            var email = User.FindFirst(ClaimTypes.Email)?.Value
                      ?? User.FindFirst("email")?.Value;

            var name = User.FindFirst(ClaimTypes.Name)?.Value
                     ?? User.FindFirst("name")?.Value
                     ?? User.Identity?.Name;

            var emailVerifiedClaim = User.FindFirst("email_verified")?.Value;
            var emailVerified = emailVerifiedClaim != null && bool.TryParse(emailVerifiedClaim, out var parsedVerified)
                ? parsedVerified
                : (bool?)null;

            if (string.IsNullOrWhiteSpace(externalId))
            {
                _logger.LogWarning("Token does not contain valid user identifier (NameIdentifier/sub missing). Claims: {Claims}",
                    User.Claims.Select(c => new { c.Type, c.Value }).ToList());
                return Unauthorized(new { message = "Invalid token: missing user identifier" });
            }

            // US 3.2.6: Gate profile until email is verified on the IAM side.
            if (emailVerified is false)
            {
                _logger.LogWarning("User {ExternalId} attempted access without verified email", externalId);
                return StatusCode(403, new { message = "Email not verified. Please verify your email before accessing the application." });
            }

            // Extract external roles from token to pass to UserService for initial role assignment
            var externalRoles = new List<string>();
            externalRoles.AddRange(User.FindAll(ClaimTypes.Role).Select(c => c.Value));
            externalRoles.AddRange(User.FindAll("roles").Select(c => c.Value));
            var realmAccess = User.FindFirst("realm_access")?.Value;
            if (!string.IsNullOrEmpty(realmAccess))
            {
                try
                {
                    using var doc = System.Text.Json.JsonDocument.Parse(realmAccess);
                    if (doc.RootElement.TryGetProperty("roles", out var rolesElement) && rolesElement.ValueKind == System.Text.Json.JsonValueKind.Array)
                    {
                        foreach (var role in rolesElement.EnumerateArray())
                        {
                            var r = role.GetString();
                            if (!string.IsNullOrEmpty(r)) externalRoles.Add(r);
                        }
                    }
                }
                catch { /* ignore */ }
            }

            var userRole = await _userService.GetUserRoleByExternalIdAsync(externalId, email, name, externalRoles);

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
    [Authorize(Policy = "AdminOnly")] // Admin only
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
    /// US 3.2.5 + 3.2.6: Create new user (Admin only) and send activation email automatically
    /// </summary>
    [HttpPost]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult<UserRoleDTO>> CreateUser(
        [FromBody] CreateUserDTO dto,
        [FromServices] Application.Services.Activation.IActivationService activationService,
        [FromServices] Application.Services.EmailService.IEmailService emailService)
    {
        try
        {
            if (dto == null)
                return BadRequest(new { message = "Invalid user data" });

            // 1. Create user
            var userRole = await _userService.CreateUserAsync(dto);

            _logger.LogInformation("User {ExternalId} created successfully", userRole.ExternalId);

            // 2. Generate activation token
            string token = "";
            string activationLink = "";
            bool emailSent = false;

            try
            {
                token = await activationService.GenerateActivationTokenAsync(
                    userRole.UserId,
                    userRole.ExternalId,
                    expirationHours: 24
                );

                // 3. Generate activation link
                var frontendUrl = Configuration["Frontend:Url"] ?? "http://localhost:4200";
                activationLink = activationService.GenerateActivationLink(token, frontendUrl);

                // 4. Send activation email automatically
                emailSent = await emailService.SendActivationEmailAsync(
                    userRole.Email,
                    userRole.Name ?? "User",
                    activationLink
                );

                if (emailSent)
                {
                    _logger.LogInformation("✅ Activation email sent to {Email}", userRole.Email);
                }
                else
                {
                    _logger.LogWarning("⚠️ Failed to send activation email to {Email}, but user was created", userRole.Email);
                }
            }
            catch (Exception emailEx)
            {
                _logger.LogError(emailEx, "❌ Error during activation email process for {Email}. User was created successfully.", userRole.Email);
                // Don't throw - user was created successfully
            }

            // 5. Return user data with activation info
            return CreatedAtAction(nameof(GetUserById), new { externalId = userRole.ExternalId }, new
            {
                user = userRole,
                activationEmailSent = emailSent,
                activationLink = !string.IsNullOrEmpty(activationLink) ? activationLink : "Email failed - generate link manually",
                message = emailSent
                    ? "User created and activation email sent successfully"
                    : "User created successfully. Email failed - use manual activation link generation."
            });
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
    [Authorize(Policy = "AdminOnly")]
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
    [Authorize(Policy = "AdminOnly")]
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
    [Authorize(Policy = "AdminOnly")]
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
    [Authorize(Policy = "AdminOnly")]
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

    /// <summary>
    /// US 3.2.5: Delete a user permanently (Admin only)
    /// </summary>
    [HttpDelete("{externalId}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult> DeleteUser(string externalId)
    {
        try
        {
            await _userService.DeleteUserAsync(externalId);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "User not found");
            return NotFound(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting user");
            return StatusCode(500, new { message = "An error occurred" });
        }
    }

    /// <summary>
    /// US 3.2.6: Generate activation token and link for a user (Admin only).
    /// This would typically be called when creating a new user and sending them an activation email.
    /// </summary>
    [HttpPost("{externalId}/generate-activation-link")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult<object>> GenerateActivationLink(
        string externalId,
        [FromServices] Application.Services.Activation.IActivationService activationService)
    {
        try
        {
            // Get user
            var user = await _userService.GetUserRoleByExternalIdAsync(externalId);
            if (user == null)
                return NotFound(new { message = "User not found" });

            // Generate activation token
            var token = await activationService.GenerateActivationTokenAsync(
                user.UserId,
                user.ExternalId,
                expirationHours: 24
            );

            // Generate full activation link
            var baseUrl = $"{Request.Scheme}://{Request.Host}";
            var frontendUrl = "http://localhost:4200"; // TODO: Get from configuration
            var activationLink = activationService.GenerateActivationLink(token, frontendUrl);

            _logger.LogInformation("Generated activation link for user {ExternalId}", externalId);

            return Ok(new
            {
                token = token,
                activationLink = activationLink,
                expiresAt = DateTime.UtcNow.AddHours(24),
                message = "Activation link generated. Send this link to the user via email."
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating activation link");
            return StatusCode(500, new { message = "An error occurred" });
        }
    }
}
