using System.Security.Claims;

namespace WebApi.Middleware;

/// <summary>
/// Middleware to log unauthorized access attempts
/// US 3.2.4: Logs must record unauthorized attempts
/// </summary>
public class UnauthorizedAccessLoggingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<UnauthorizedAccessLoggingMiddleware> _logger;

    public UnauthorizedAccessLoggingMiddleware(
        RequestDelegate next,
        ILogger<UnauthorizedAccessLoggingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        await _next(context);

        // Log 403 Forbidden responses
        if (context.Response.StatusCode == StatusCodes.Status403Forbidden)
        {
            var user = context.User;
            var externalId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value
                           ?? user.FindFirst("sub")?.Value
                           ?? "Anonymous";
            var role = user.FindFirst("internal_role")?.Value
                      ?? user.FindFirst(ClaimTypes.Role)?.Value
                      ?? "No Role";
            var path = context.Request.Path;
            var method = context.Request.Method;
            var ipAddress = context.Connection.RemoteIpAddress?.ToString() ?? "Unknown";

            _logger.LogWarning(
                "🚫 UNAUTHORIZED ACCESS ATTEMPT - User: {ExternalId}, Role: {Role}, " +
                "Path: {Method} {Path}, IP: {IpAddress}, Time: {Time}",
                externalId, role, method, path, ipAddress, DateTime.UtcNow);
        }

        // Log 401 Unauthorized responses
        if (context.Response.StatusCode == StatusCodes.Status401Unauthorized)
        {
            var path = context.Request.Path;
            var method = context.Request.Method;
            var ipAddress = context.Connection.RemoteIpAddress?.ToString() ?? "Unknown";

            _logger.LogWarning(
                "🔒 UNAUTHENTICATED ACCESS ATTEMPT - Path: {Method} {Path}, IP: {IpAddress}, Time: {Time}",
                method, path, ipAddress, DateTime.UtcNow);
        }
    }
}

