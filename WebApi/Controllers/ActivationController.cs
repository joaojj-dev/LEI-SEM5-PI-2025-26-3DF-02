using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Application.Services.Activation;
using Application.DTO;
using System.Text.Json;
using System.Net.Http.Headers;

namespace WebApi.Controllers;

/// <summary>
/// US 3.2.6: Secure user activation via link with IAM authentication.
/// Handles activation flow:
/// 1. User clicks link -> GET /activate?token=xxx
/// 2. If not authenticated -> redirect to Keycloak
/// 3. Keycloak redirects back -> GET /auth/callback?code=xxx&state=token
/// 4. Validate authenticated user matches token -> activate account
/// </summary>
[Route("api")]
[ApiController]
public class ActivationController : ControllerBase
{
    private readonly IActivationService _activationService;
    private readonly IConfiguration _configuration;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly ILogger<ActivationController> _logger;

    public ActivationController(
        IActivationService activationService,
        IConfiguration configuration,
        IHttpClientFactory httpClientFactory,
        ILogger<ActivationController> logger)
    {
        _activationService = activationService;
        _configuration = configuration;
        _httpClientFactory = httpClientFactory;
        _logger = logger;
    }

    /// <summary>
    /// Step 1: User clicks activation link.
    /// If authenticated, complete activation immediately.
    /// If not authenticated, redirect to Keycloak with token as state.
    /// GET /api/activate?token=xxx
    /// </summary>
    [HttpGet("activate")]
    [AllowAnonymous]
    public async Task<IActionResult> Activate([FromQuery] string token)
    {
        if (string.IsNullOrWhiteSpace(token))
        {
            _logger.LogWarning("Activation attempt without token");
            return BadRequest(new { error = "missing_token", message = "Activation token is required" });
        }

        // Validate token exists and is valid
        var tokenData = await _activationService.ValidateTokenAsync(token);
        if (tokenData == null || !tokenData.IsValid)
        {
            _logger.LogWarning("Invalid activation token: {Token}", token);
            return BadRequest(new
            {
                error = "invalid_token",
                message = "Activation link is invalid or has expired"
            });
        }

        // Check if user is already authenticated
        if (User.Identity?.IsAuthenticated == true)
        {
            var authenticatedExternalId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                                         ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrWhiteSpace(authenticatedExternalId))
            {
                _logger.LogWarning("Authenticated user has no valid identifier");
                return Unauthorized(new { error = "invalid_token", message = "Invalid authentication token" });
            }

            // Complete activation directly
            var authenticatedEmail = User.FindFirst(ClaimTypes.Email)?.Value ?? User.FindFirst("email")?.Value;

            // CRITICAL FIX: Pass email to service
            var result = await _activationService.CompleteActivationAsync(token, authenticatedExternalId, authenticatedEmail);

            if (result.Success)
            {
                _logger.LogInformation("User {ExternalId} activated successfully", authenticatedExternalId);
                return Ok(result);
            }
            else
            {
                _logger.LogWarning("Activation failed for {ExternalId}: {Error}", authenticatedExternalId, result.ErrorCode);
                return BadRequest(new { error = result.ErrorCode, message = result.Message });
            }
        }

        // User not authenticated - build Keycloak authorization URL
        var authority = _configuration["Keycloak:Authority"];
        var clientId = _configuration["Keycloak:ClientId"] ?? "absantee-frontend";
        var frontendUrl = _configuration["Frontend:Url"] ?? "http://localhost:4200";

        // Redirect back to frontend activation page with token
        var redirectUri = $"{frontendUrl}/auth/callback";

        var authorizationUrl = $"{authority}/protocol/openid-connect/auth" +
                              $"?client_id={Uri.EscapeDataString(clientId)}" +
                              $"&response_type=code" +
                              $"&scope=openid%20profile%20email" +
                              $"&redirect_uri={Uri.EscapeDataString(redirectUri)}" +
                              $"&state={Uri.EscapeDataString(token)}"; // Token passed as state

        _logger.LogInformation("Redirecting unauthenticated user to Keycloak for activation");

        // Return JSON response with redirect URL (for frontend to handle)
        return Ok(new
        {
            requiresAuthentication = true,
            authorizationUrl = authorizationUrl,
            message = "Please authenticate to complete activation"
        });
    }

    /// <summary>
    /// Step 2: OAuth callback after Keycloak authentication.
    /// Exchange code for tokens, validate user, complete activation.
    /// GET /api/auth/callback?code=xxx&state=token
    /// </summary>
    [HttpPost("auth/complete-activation")]
    [AllowAnonymous]
    public async Task<IActionResult> CompleteActivationWithCode([FromBody] ActivationCallbackRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Code))
        {
            return BadRequest(new { error = "missing_code", message = "Authorization code is required" });
        }

        if (string.IsNullOrWhiteSpace(request.Token))
        {
            return BadRequest(new { error = "missing_token", message = "Activation token is required" });
        }

        try
        {
            // Exchange authorization code for tokens
            var tokenResponse = await ExchangeCodeForTokens(request.Code, request.RedirectUri);

            if (tokenResponse == null)
            {
                return BadRequest(new { error = "token_exchange_failed", message = "Failed to obtain access token" });
            }

            // Extract user's external ID and email from id_token
            var externalId = ExtractSubFromIdToken(tokenResponse.IdToken);
            var email = ExtractEmailFromIdToken(tokenResponse.IdToken);

            _logger.LogInformation("🔍 Extracted from id_token: ExternalId={ExternalId}, Email={Email}",
                externalId ?? "(null)", email ?? "(null)");

            if (string.IsNullOrWhiteSpace(externalId) && string.IsNullOrWhiteSpace(email))
            {
                _logger.LogError("❌ Failed to extract both externalId and email from id_token");
                return BadRequest(new { error = "invalid_id_token", message = "Could not extract user identity from token" });
            }


            // Complete activation (pass email if available)
            var result = await _activationService.CompleteActivationAsync(request.Token, externalId ?? string.Empty, email);

            if (result.Success)
            {
                _logger.LogInformation("User {ExternalId} activated successfully via OAuth callback", externalId);

                // Return tokens and user info
                return Ok(new
                {
                    success = true,
                    message = result.Message,
                    user = result.User,
                    accessToken = tokenResponse.AccessToken,
                    idToken = tokenResponse.IdToken,
                    refreshToken = tokenResponse.RefreshToken
                });
            }
            else
            {
                _logger.LogWarning("Activation failed: {Error}", result.ErrorCode);
                return BadRequest(new { error = result.ErrorCode, message = result.Message });
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during activation OAuth callback");
            return StatusCode(500, new { error = "internal_error", message = "An error occurred during activation" });
        }
    }

    /// <summary>
    /// Exchange authorization code for access token, id_token, and refresh token.
    /// </summary>
    private async Task<TokenResponse?> ExchangeCodeForTokens(string code, string redirectUri)
    {
        try
        {
            var authority = _configuration["Keycloak:Authority"];
            var clientId = _configuration["Keycloak:ClientId"] ?? "absantee-frontend";
            var clientSecret = _configuration["Keycloak:ClientSecret"];

            var tokenEndpoint = $"{authority}/protocol/openid-connect/token";

            var client = _httpClientFactory.CreateClient();

            var formData = new Dictionary<string, string>
            {
                { "grant_type", "authorization_code" },
                { "code", code },
                { "redirect_uri", redirectUri },
                { "client_id", clientId }
            };

            // Add client_secret if configured (confidential client)
            if (!string.IsNullOrWhiteSpace(clientSecret))
            {
                formData["client_secret"] = clientSecret;
            }

            var content = new FormUrlEncodedContent(formData);

            _logger.LogDebug("Exchanging authorization code at {TokenEndpoint}", tokenEndpoint);

            var response = await client.PostAsync(tokenEndpoint, content);

            if (!response.IsSuccessStatusCode)
            {
                var errorContent = await response.Content.ReadAsStringAsync();
                _logger.LogError("Token exchange failed with status {StatusCode}: {Error}",
                    response.StatusCode, errorContent);
                return null;
            }

            var json = await response.Content.ReadAsStringAsync();
            var tokenResponse = JsonSerializer.Deserialize<TokenResponse>(json, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            return tokenResponse;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Exception during token exchange");
            return null;
        }
    }

    /// <summary>
    /// Extract the "sub" claim from an id_token (simple JWT parsing without validation).
    /// In production, use proper JWT validation library.
    /// </summary>
    private string? ExtractSubFromIdToken(string? idToken)
    {
        if (string.IsNullOrWhiteSpace(idToken))
            return null;

        try
        {
            // JWT format: header.payload.signature
            var parts = idToken.Split('.');
            if (parts.Length != 3)
                return null;

            // Decode base64url payload
            var payload = parts[1];
            payload = payload.Replace('-', '+').Replace('_', '/');

            // Add padding if needed
            switch (payload.Length % 4)
            {
                case 2: payload += "=="; break;
                case 3: payload += "="; break;
            }

            var jsonBytes = Convert.FromBase64String(payload);
            var json = System.Text.Encoding.UTF8.GetString(jsonBytes);

            var claims = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(json);

            if (claims != null && claims.TryGetValue("sub", out var subElement))
            {
                return subElement.GetString();
            }

            return null;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error extracting sub from id_token");
            return null;
        }
    }

    /// <summary>
    /// Extract the "email" claim from an id_token (simple JWT parsing without validation).
    /// In production, use proper JWT validation library.
    /// </summary>
    private string? ExtractEmailFromIdToken(string? idToken)
    {
        if (string.IsNullOrWhiteSpace(idToken))
            return null;

        try
        {
            // JWT format: header.payload.signature
            var parts = idToken.Split('.');
            if (parts.Length != 3)
                return null;

            // Decode base64url payload
            var payload = parts[1];
            payload = payload.Replace('-', '+').Replace('_', '/');

            // Add padding if needed
            switch (payload.Length % 4)
            {
                case 2: payload += "=="; break;
                case 3: payload += "="; break;
            }

            var jsonBytes = Convert.FromBase64String(payload);
            var json = System.Text.Encoding.UTF8.GetString(jsonBytes);

            var claims = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(json);

            if (claims != null && claims.TryGetValue("email", out var emailElement))
            {
                return emailElement.GetString();
            }

            return null;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error extracting email from id_token");
            return null;
        }
    }

    /// <summary>
    /// SECURE ACTIVATION ENDPOINT (Called by Frontend after Login)
    /// </summary>
    [HttpPost("activate/complete")]
    [Authorize]
    public async Task<IActionResult> CompleteActivationSecure([FromBody] DirectActivationRequest request)
    {
        if (string.IsNullOrWhiteSpace(request?.Token))
        {
            return BadRequest(new { error = "missing_token", message = "Activation token is required" });
        }

        try
        {
            // Extract authenticated user's external ID from JWT claims
            var authenticatedExternalId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                                         ?? User.FindFirst("sub")?.Value
                                         ?? User.FindFirst("preferred_username")?.Value;

            // CRITICAL: Extract email for fallback validation
            var authenticatedEmail = User.FindFirst(ClaimTypes.Email)?.Value
                                    ?? User.FindFirst("email")?.Value;

            _logger.LogInformation("Secure activation attempt by authenticated user: ExternalId={ExternalId}, Email={Email}",
                authenticatedExternalId, authenticatedEmail);

            if (string.IsNullOrWhiteSpace(authenticatedExternalId))
            {
                _logger.LogWarning("Authenticated user has no valid identifier in JWT");
                return Unauthorized(new {
                    error = "invalid_authentication",
                    message = "Could not identify authenticated user from token"
                });
            }

            // Validate activation token existence/expiry first
            var tokenData = await _activationService.ValidateTokenAsync(request.Token);
            if (tokenData == null)
            {
                _logger.LogWarning("Activation token not found: {Token}", request.Token);
                return BadRequest(new {
                    error = "token_not_found",
                    message = "Activation token does not exist"
                });
            }

            if (!tokenData.IsValid)
            {
                _logger.LogWarning("Activation token invalid: {Token}, Consumed={IsConsumed}, Expired={IsExpired}",
                    request.Token, tokenData.IsConsumed, tokenData.ExpiresAt < DateTime.UtcNow);
                return BadRequest(new {
                    error = "invalid_token",
                    message = tokenData.IsConsumed ? "Activation link has already been used" : "Activation link has expired",
                    details = new {
                        isConsumed = tokenData.IsConsumed,
                        isExpired = tokenData.ExpiresAt < DateTime.UtcNow,
                        expiresAt = tokenData.ExpiresAt
                    }
                });
            }

            // CALL SERVICE WITH EMAIL FALLBACK
            var result = await _activationService.CompleteActivationAsync(
                    request.Token,
                    authenticatedExternalId,
                    authenticatedEmail // <--- Parâmetro crítico adicionado aqui
             );

            if (result.Success)
            {
                _logger.LogInformation("✅ User {ExternalId} activated successfully via secure endpoint", authenticatedExternalId);
                return Ok(new {
                    success = true,
                    message = result.Message,
                    user = result.User
                });
            }
            else
            {
                _logger.LogWarning("Secure activation failed: {ErrorCode} - {Message}", result.ErrorCode, result.Message);

                // Return appropriate status code based on error
                if (result.ErrorCode == "identity_mismatch")
                {
                    return StatusCode(403, new {
                        error = result.ErrorCode,
                        message = result.Message,
                        success = false
                    });
                }

                return BadRequest(new {
                    error = result.ErrorCode,
                    message = result.Message,
                    success = false
                });
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Exception during secure activation");
            return StatusCode(500, new {
                error = "internal_error",
                message = "An error occurred during activation"
            });
        }
    }

    /// <summary>
    /// DEBUG/DEV ONLY: Activate user directly with token (bypasses OAuth for testing)
    /// POST /api/activate/direct
    /// Body: { "token": "xyz123..." }
    /// </summary>
    [HttpPost("activate/direct")]
    [AllowAnonymous]
    public async Task<IActionResult> ActivateDirect([FromBody] DirectActivationRequest request)
    {
        if (string.IsNullOrWhiteSpace(request?.Token))
        {
            return BadRequest(new { error = "missing_token", message = "Token is required" });
        }

        try
        {
            _logger.LogInformation("Direct activation attempt with token: {Token}", request.Token);

            // Validate token
            var tokenData = await _activationService.ValidateTokenAsync(request.Token);
            if (tokenData == null)
            {
                _logger.LogWarning("Token not found: {Token}", request.Token);
                return BadRequest(new
                {
                    error = "token_not_found",
                    message = "Activation token does not exist"
                });
            }

            if (!tokenData.IsValid)
            {
                _logger.LogWarning("Token invalid or expired: {Token}, IsConsumed: {IsConsumed}, ExpiresAt: {ExpiresAt}",
                    request.Token, tokenData.IsConsumed, tokenData.ExpiresAt);
                return BadRequest(new
                {
                    error = "invalid_token",
                    message = "Activation link is invalid or has expired",
                    details = new
                    {
                        isConsumed = tokenData.IsConsumed,
                        expiresAt = tokenData.ExpiresAt,
                        isExpired = tokenData.ExpiresAt < DateTime.UtcNow
                    }
                });
            }

            // Use the UserExternalId from the token itself (bypass IAM validation for debug)
            _logger.LogInformation("Activating user with ExternalId: {ExternalId}", tokenData.UserExternalId);

            // Pass null email since this is direct/debug activation
            var result = await _activationService.CompleteActivationAsync(request.Token, tokenData.UserExternalId, null);

            if (result.Success)
            {
                _logger.LogInformation("✅ User {ExternalId} activated successfully via direct method", tokenData.UserExternalId);
                return Ok(new
                {
                    success = true,
                    message = result.Message,
                    user = result.User
                });
            }
            else
            {
                _logger.LogError("❌ Direct activation failed: {ErrorCode} - {Message}", result.ErrorCode, result.Message);
                return BadRequest(new {
                    error = result.ErrorCode,
                    message = result.Message,
                    success = false
                });
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Exception during direct activation");
            return StatusCode(500, new {
                error = "internal_error",
                message = "An error occurred during activation",
                details = ex.Message
            });
        }
    }

    /// <summary>
    /// DEBUG: Check activation token status
    /// GET /api/activate/check?token=xxx
    /// </summary>
    [HttpGet("activate/check")]
    [AllowAnonymous]
    public async Task<IActionResult> CheckToken([FromQuery] string token)
    {
        if (string.IsNullOrWhiteSpace(token))
        {
            return BadRequest(new { error = "missing_token", message = "Token parameter is required" });
        }

        _logger.LogInformation("Checking token status: {Token}", token);

        var tokenData = await _activationService.ValidateTokenAsync(token);
        if (tokenData == null)
        {
            return NotFound(new {
                error = "token_not_found",
                message = "Token does not exist in database"
            });
        }

        return Ok(new
        {
            token = tokenData.Token,
            userId = tokenData.UserId,
            userExternalId = tokenData.UserExternalId,
            expiresAt = tokenData.ExpiresAt,
            isConsumed = tokenData.IsConsumed,
            isValid = tokenData.IsValid,
            isExpired = tokenData.ExpiresAt < DateTime.UtcNow,
            createdAt = tokenData.CreatedAt,
            consumedAt = tokenData.ConsumedAt
        });
    }
}

/// <summary>
/// Request model for activation callback.
/// </summary>
public class ActivationCallbackRequest
{
    public string Code { get; set; } = string.Empty;
    public string Token { get; set; } = string.Empty;
    public string RedirectUri { get; set; } = string.Empty;
}

/// <summary>
/// Request model for direct activation (debug/testing).
/// </summary>
public class DirectActivationRequest
{
    public string Token { get; set; } = string.Empty;
}

/// <summary>
/// Token response from Keycloak.
/// </summary>
public class TokenResponse
{
    public string? AccessToken { get; set; }
    public string? IdToken { get; set; }
    public string? RefreshToken { get; set; }
    public int ExpiresIn { get; set; }
    public string? TokenType { get; set; }
}