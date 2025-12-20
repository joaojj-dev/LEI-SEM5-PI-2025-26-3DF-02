using Microsoft.AspNetCore.Authentication;
using System.Security.Claims;
using Application.Services.User;

namespace WebApi.Authorization;

/// <summary>
/// Custom claims transformation to add internal role to user claims
/// US 3.2.4: Load internal role from database and add to claims
/// </summary>
public class ClaimsTransformation : IClaimsTransformation
{
    private readonly IUserService _userService;
    private readonly ILogger<ClaimsTransformation> _logger;

    public ClaimsTransformation(IUserService userService, ILogger<ClaimsTransformation> logger)
    {
        _userService = userService;
        _logger = logger;
    }

    public async Task<ClaimsPrincipal> TransformAsync(ClaimsPrincipal principal)
    {
        // If already transformed, skip
        if (principal.HasClaim(c => c.Type == "internal_role"))
        {
            return principal;
        }

        // Get external ID from JWT token
        var externalId = principal.FindFirst(ClaimTypes.NameIdentifier)?.Value
                        ?? principal.FindFirst("sub")?.Value;

        var emailFromToken = principal.FindFirst(ClaimTypes.Email)?.Value
                           ?? principal.FindFirst("email")?.Value;

        var nameFromToken = principal.FindFirst(ClaimTypes.Name)?.Value
                          ?? principal.FindFirst("name")?.Value
                          ?? principal.Identity?.Name;

        if (string.IsNullOrWhiteSpace(externalId))
        {
            _logger.LogWarning("⚠️ No external ID found in token, cannot load internal role");
            return principal;
        }

        try
        {
            // Extract external roles from token to pass to UserService for initial role assignment
            var externalRoles = new List<string>();
            
            // 1. Check for standard Role claims
            externalRoles.AddRange(principal.FindAll(ClaimTypes.Role).Select(c => c.Value));
            externalRoles.AddRange(principal.FindAll("roles").Select(c => c.Value));

            // 2. Check for realm_access (Keycloak specific)
            var realmAccess = principal.FindFirst("realm_access")?.Value;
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
                catch { /* ignore parsing errors */ }
            }

            // Load user role from database
            var userRole = await _userService.GetUserRoleByExternalIdAsync(externalId, emailFromToken, nameFromToken, externalRoles);

            if (userRole != null && userRole.IsActive)
            {
                var claimsIdentity = new ClaimsIdentity();
                claimsIdentity.AddClaim(new Claim("internal_role", userRole.Role));
                claimsIdentity.AddClaim(new Claim(ClaimTypes.Role, userRole.Role));
                claimsIdentity.AddClaim(new Claim("user_id", userRole.UserId.ToString()));
                claimsIdentity.AddClaim(new Claim(ClaimTypes.Email, userRole.Email));

                // Add permissions as claims
                foreach (var permission in userRole.Permissions)
                {
                    claimsIdentity.AddClaim(new Claim("permission", permission));
                }

                principal.AddIdentity(claimsIdentity);
                _logger.LogInformation("✅ Added internal role '{Role}' to user claims", userRole.Role);
            }
            else
            {
                _logger.LogWarning("⚠️ User {ExternalId} has no active role", externalId);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "❌ Error loading user role during claims transformation");
        }

        return principal;
    }
}
