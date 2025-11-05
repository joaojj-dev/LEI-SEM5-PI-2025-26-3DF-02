/*using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace WebApi.Authorization;

/// <summary>
/// Authorization handler for role-based access control
/// US 3.2.4: Enforce RBAC on backend routes
/// </summary>
public class RoleAuthorizationHandler : AuthorizationHandler<RoleRequirement>
{
    private readonly ILogger<RoleAuthorizationHandler> _logger;

    public RoleAuthorizationHandler(ILogger<RoleAuthorizationHandler> logger)
    {
        _logger = logger;
    }

    protected override Task HandleRequirementAsync(
        AuthorizationHandlerContext context,
        RoleRequirement requirement)
    {
        // Get user's role from claims (set by our custom claims transformation)
        var roleClaim = context.User.FindFirst("internal_role")
                       ?? context.User.FindFirst(ClaimTypes.Role);

        if (roleClaim == null)
        {
            _logger.LogWarning("⚠️ User has no role claim, access denied");
            context.Fail();
            return Task.CompletedTask;
        }

        var userRole = roleClaim.Value;

        // Check if user's role is in the allowed roles
        if (requirement.AllowedRoles.Contains(userRole, StringComparer.OrdinalIgnoreCase))
        {
            _logger.LogInformation("✅ User with role '{Role}' authorized", userRole);
            context.Succeed(requirement);
        }
        else
        {
            _logger.LogWarning("❌ User with role '{Role}' not authorized. Required: {RequiredRoles}",
                userRole, string.Join(", ", requirement.AllowedRoles));
            context.Fail();
        }

        return Task.CompletedTask;
    }
}
*/
