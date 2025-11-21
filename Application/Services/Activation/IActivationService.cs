namespace Application.Services.Activation;

using Application.DTO;

/// <summary>
/// Service interface for user activation flow.
/// US 3.2.6: Secure first-access authentication via activation link.
/// </summary>
public interface IActivationService
{
    /// <summary>
    /// Generate and store a new activation token for a user.
    /// </summary>
    /// <param name="userId">Internal user ID</param>
    /// <param name="userExternalId">External IAM identifier (Keycloak sub)</param>
    /// <param name="expirationHours">Hours until token expires (default: 24)</param>
    /// <returns>The generated activation token string</returns>
    Task<string> GenerateActivationTokenAsync(long userId, string userExternalId, int expirationHours = 24);

    /// <summary>
    /// Validate an activation token (check if exists, not expired, not consumed).
    /// </summary>
    /// <param name="token">Token string from activation link</param>
    /// <returns>Token data if valid, null otherwise</returns>
    Task<ActivationTokenDTO?> ValidateTokenAsync(string token);

    /// <summary>
    /// Complete the activation process: verify user identity and activate account.
    /// </summary>
    /// <param name="token">Token string</param>
    /// <param name="authenticatedExternalId">External ID from IAM token (sub claim)</param>
    /// <param name="authenticatedEmail">Optional email from IAM token (email claim)</param>
    /// <returns>Success result or error details</returns>
    Task<ActivationResultDTO> CompleteActivationAsync(string token, string authenticatedExternalId, string? authenticatedEmail = null);

    /// <summary>
    /// Generate the full activation link URL (for email).
    /// </summary>
    /// <param name="token">Activation token</param>
    /// <param name="baseUrl">Application base URL</param>
    /// <returns>Complete activation link</returns>
    string GenerateActivationLink(string token, string baseUrl);
}
