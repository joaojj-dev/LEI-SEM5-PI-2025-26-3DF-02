namespace Application.Services.Activation;

using System;
using System.Security.Cryptography;
using System.Threading.Tasks;
using Application.DTO;
using Application.Mappers;
using Domain.IRepository;
using Domain.Model;
using Microsoft.Extensions.Logging;

/// <summary>
/// Service implementation for secure user activation via link.
/// US 3.2.6: Activation link with IAM authentication.
/// </summary>
public class ActivationService : IActivationService
{
    private readonly IActivationTokenRepository _tokenRepository;
    private readonly IUserRepository _userRepository;
    private readonly UserMapper _userMapper;
    private readonly ILogger<ActivationService> _logger;

    public ActivationService(
        IActivationTokenRepository tokenRepository,
        IUserRepository userRepository,
        UserMapper userMapper,
        ILogger<ActivationService> logger)
    {
        _tokenRepository = tokenRepository ?? throw new ArgumentNullException(nameof(tokenRepository));
        _userRepository = userRepository ?? throw new ArgumentNullException(nameof(userRepository));
        _userMapper = userMapper ?? throw new ArgumentNullException(nameof(userMapper));
        _logger = logger ?? throw new ArgumentNullException(nameof(logger));
    }

    /// <summary>
    /// Generate a cryptographically secure activation token.
    /// </summary>
    public async Task<string> GenerateActivationTokenAsync(long userId, string userExternalId, int expirationHours = 24)
    {
        if (string.IsNullOrWhiteSpace(userExternalId))
            throw new ArgumentException("User external ID cannot be empty", nameof(userExternalId));

        // Verify user exists
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null)
            throw new InvalidOperationException($"User with ID {userId} not found");

        // Generate secure random token
        var tokenString = GenerateSecureToken();

        // Create token with expiration
        var expiresAt = DateTime.UtcNow.AddHours(expirationHours);
        var token = new ActivationToken(tokenString, userId, userExternalId, expiresAt);

        await _tokenRepository.AddAsync(token);

        _logger.LogInformation("Generated activation token for user {UserId} (ExternalId: {ExternalId}), expires at {ExpiresAt}",
            userId, userExternalId, expiresAt);

        return tokenString;
    }

    /// <summary>
    /// Validate an activation token.
    /// </summary>
    public async Task<ActivationTokenDTO?> ValidateTokenAsync(string token)
    {
        if (string.IsNullOrWhiteSpace(token))
            return null;

        var activationToken = await _tokenRepository.GetByTokenAsync(token);

        if (activationToken == null)
        {
            _logger.LogWarning("Activation token not found: {Token}", token);
            return null;
        }

        var dto = new ActivationTokenDTO
        {
            Id = activationToken.Id,
            Token = activationToken.Token,
            UserId = activationToken.UserId,
            UserExternalId = activationToken.UserExternalId,
            ExpiresAt = activationToken.ExpiresAt,
            IsConsumed = activationToken.IsConsumed,
            ConsumedAt = activationToken.ConsumedAt,
            CreatedAt = activationToken.CreatedAt,
            IsValid = activationToken.IsValid()
        };

        if (!dto.IsValid)
        {
            _logger.LogWarning("Activation token is invalid or expired: {Token}", token);
        }

        return dto;
    }

    /// <summary>
    /// Complete the activation: verify identity match and activate user.
    /// </summary>
    public async Task<ActivationResultDTO> CompleteActivationAsync(string token, string authenticatedExternalId)
    {
        if (string.IsNullOrWhiteSpace(token))
            return new ActivationResultDTO
            {
                Success = false,
                Message = "Token is required",
                ErrorCode = "MISSING_TOKEN"
            };

        if (string.IsNullOrWhiteSpace(authenticatedExternalId))
            return new ActivationResultDTO
            {
                Success = false,
                Message = "User must be authenticated",
                ErrorCode = "NOT_AUTHENTICATED"
            };

        // Get token
        var activationToken = await _tokenRepository.GetByTokenAsync(token);
        if (activationToken == null)
        {
            _logger.LogWarning("Activation attempt with invalid token: {Token}", token);
            return new ActivationResultDTO
            {
                Success = false,
                Message = "Invalid or expired activation link",
                ErrorCode = "INVALID_TOKEN"
            };
        }

        // Check if token is valid (not expired, not consumed)
        if (!activationToken.IsValid())
        {
            _logger.LogWarning("Activation attempt with expired/consumed token: {Token}", token);
            return new ActivationResultDTO
            {
                Success = false,
                Message = "Activation link has expired or has already been used",
                ErrorCode = "EXPIRED_TOKEN"
            };
        }

        // CRITICAL: Verify authenticated user matches token's user
        if (activationToken.UserExternalId != authenticatedExternalId)
        {
            _logger.LogError("Activation security violation: Token for {TokenUser} used by {AuthUser}",
                activationToken.UserExternalId, authenticatedExternalId);

            return new ActivationResultDTO
            {
                Success = false,
                Message = "Authentication mismatch: You are not authorized to use this activation link",
                ErrorCode = "UNAUTHORIZED_USER"
            };
        }

        // Get user and activate
        var user = await _userRepository.GetByIdAsync(activationToken.UserId);
        if (user == null)
        {
            _logger.LogError("User not found for activation token: UserId={UserId}", activationToken.UserId);
            return new ActivationResultDTO
            {
                Success = false,
                Message = "User account not found",
                ErrorCode = "USER_NOT_FOUND"
            };
        }

        // Activate user
        user.Activate();
        await _userRepository.UpdateAsync(user);

        // Mark token as consumed
        activationToken.Consume();
        await _tokenRepository.UpdateAsync(activationToken);

        _logger.LogInformation("User {ExternalId} successfully activated via token", authenticatedExternalId);

        return new ActivationResultDTO
        {
            Success = true,
            Message = "Account activated successfully",
            User = _userMapper.ToRoleDTO(user)
        };
    }

    /// <summary>
    /// Generate complete activation link for email.
    /// </summary>
    public string GenerateActivationLink(string token, string baseUrl)
    {
        if (string.IsNullOrWhiteSpace(token))
            throw new ArgumentException("Token cannot be empty", nameof(token));

        if (string.IsNullOrWhiteSpace(baseUrl))
            throw new ArgumentException("Base URL cannot be empty", nameof(baseUrl));

        // Remove trailing slash
        baseUrl = baseUrl.TrimEnd('/');

        return $"{baseUrl}/activate?token={Uri.EscapeDataString(token)}";
    }

    /// <summary>
    /// Generate a cryptographically secure random token.
    /// </summary>
    private static string GenerateSecureToken()
    {
        // Generate 32 random bytes (256 bits)
        var randomBytes = new byte[32];
        using (var rng = RandomNumberGenerator.Create())
        {
            rng.GetBytes(randomBytes);
        }

        // Convert to base64 URL-safe string
        return Convert.ToBase64String(randomBytes)
            .Replace('+', '-')
            .Replace('/', '_')
            .TrimEnd('=');
    }
}

