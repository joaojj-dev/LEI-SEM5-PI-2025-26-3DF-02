using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace WebApi.IntegrationTests.Helpers;

/// <summary>
/// Authentication handler used in integration tests to bypass Keycloak and provide fixed roles.
/// </summary>
public class TestAuthHandler : AuthenticationHandler<AuthenticationSchemeOptions>
{
    public const string AuthenticationScheme = "Test";

    public TestAuthHandler(
        IOptionsMonitor<AuthenticationSchemeOptions> options,
        ILoggerFactory logger,
        UrlEncoder encoder,
        ISystemClock clock) : base(options, logger, encoder, clock)
    {
    }

    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        // Allow anonymous flow for activation endpoints when no auth header is provided
        var path = Context.Request.Path.Value ?? string.Empty;
        var hasAuthHeader = !string.IsNullOrWhiteSpace(Context.Request.Headers["Authorization"]);
        if (!hasAuthHeader && path.StartsWith("/api/activate", StringComparison.OrdinalIgnoreCase))
        {
            return Task.FromResult(AuthenticateResult.NoResult());
        }

        var claims = new[]
        {
            new Claim(ClaimTypes.Name, "Integration Test User"),
            new Claim(ClaimTypes.NameIdentifier, "test-user-1"),
            // Cover the role policies used by the controllers under test
            new Claim(ClaimTypes.Role, "admin"),
            new Claim(ClaimTypes.Role, "portauthorityofficer"),
            new Claim(ClaimTypes.Role, "shippingagentrepresentative"),
            new Claim(ClaimTypes.Role, "logisticsoperator")
        };

        var identity = new ClaimsIdentity(claims, AuthenticationScheme);
        var principal = new ClaimsPrincipal(identity);
        var ticket = new AuthenticationTicket(principal, AuthenticationScheme);

        return Task.FromResult(AuthenticateResult.Success(ticket));
    }
}
