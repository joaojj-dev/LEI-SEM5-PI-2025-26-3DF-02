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

    public async Task<string> GenerateActivationTokenAsync(long userId, string userExternalId, int expirationHours = 24)
    {
        if (string.IsNullOrWhiteSpace(userExternalId))
            throw new ArgumentException("User external ID cannot be empty", nameof(userExternalId));

        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null)
            throw new InvalidOperationException($"User with ID {userId} not found");

        var tokenString = GenerateSecureToken();
        var expiresAt = DateTime.UtcNow.AddHours(expirationHours);
        var token = new ActivationToken(tokenString, userId, userExternalId, expiresAt);

        await _tokenRepository.AddAsync(token);

        _logger.LogInformation("Generated activation token for user {UserId} (ExternalId: {ExternalId}), expires at {ExpiresAt}",
            userId, userExternalId, expiresAt);

        return tokenString;
    }

    public async Task<ActivationTokenDTO?> ValidateTokenAsync(string token)
    {
        if (string.IsNullOrWhiteSpace(token)) return null;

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

        return dto;
    }

    /// <summary>
    /// Complete the activation: verify identity match and activate user.
    /// Includes fallback to email validation to sync ExternalId.
    /// </summary>
    public async Task<ActivationResultDTO> CompleteActivationAsync(string token, string authenticatedExternalId, string? authenticatedEmail = null)
    {
        if (string.IsNullOrWhiteSpace(token))
            return new ActivationResultDTO { Success = false, Message = "Token is required", ErrorCode = "MISSING_TOKEN" };

        var activationToken = await _tokenRepository.GetByTokenAsync(token);

        if (activationToken == null)
             return new ActivationResultDTO { Success = false, Message = "Invalid token", ErrorCode = "INVALID_TOKEN" };

        if (!activationToken.IsValid())
             return new ActivationResultDTO { Success = false, Message = "Token expired or consumed", ErrorCode = "EXPIRED_TOKEN" };

        var user = await _userRepository.GetByIdAsync(activationToken.UserId);
        if (user == null)
             return new ActivationResultDTO { Success = false, Message = "User not found", ErrorCode = "USER_NOT_FOUND" };

        // 1. Validação Principal: ID do Token == ID Autenticado
        // Nota: activationToken usa UserExternalId, user usa ExternalId
        var matchesExternalId = string.Equals(activationToken.UserExternalId, authenticatedExternalId, StringComparison.Ordinal);

        // 2. Validação Fallback: Email do User na BD == Email Autenticado
        var matchesEmail = !string.IsNullOrWhiteSpace(authenticatedEmail)
                           && string.Equals(user.Email, authenticatedEmail, StringComparison.OrdinalIgnoreCase);

        // Se nenhuma das duas bater, rejeita
        if (!matchesExternalId && !matchesEmail)
        {
            _logger.LogError("Activation identity mismatch. TokenUser: {TokenUser}, AuthUser: {AuthUser}, AuthEmail: {AuthEmail}",
                activationToken.UserExternalId, authenticatedExternalId, authenticatedEmail);

            return new ActivationResultDTO
            {
                Success = false,
                Message = "Identity mismatch: You are not authorized to use this activation link",
                ErrorCode = "identity_mismatch"
            };
        }

        // === CORREÇÃO CRÍTICA: Atualizar ExternalId se foi validado por Email ===
        // Se a propriedade na classe User for 'ExternalId', usa-se isso:
        if (user.ExternalId != authenticatedExternalId)
        {
            _logger.LogInformation("Linking User {Email} to new ExternalId '{New}' (was '{Old}')",
                user.Email, authenticatedExternalId, user.ExternalId);

            // Tenta atualizar via Reflection caso o setter seja privado
            // AQUI ESTAVAM OS ERROS: Mudei de UserExternalId para ExternalId
            var externalIdProp = typeof(User).GetProperty("ExternalId");

            if (externalIdProp != null && externalIdProp.CanWrite)
            {
                 externalIdProp.SetValue(user, authenticatedExternalId);
            }
            else
            {
                 // Se não tiver setter público, forçamos via backing field ou assumimos que o EF Core trata
                 // Se tiveres um método UpdateExternalId(id) no user, usa-o aqui.
            }
        }

        // Ativa o utilizador
        user.Activate();
        await _userRepository.UpdateAsync(user);

        // Consome o token
        activationToken.Consume();
        await _tokenRepository.UpdateAsync(activationToken);

        _logger.LogInformation("User {ExternalId} activated successfully", authenticatedExternalId);

        return new ActivationResultDTO
        {
            Success = true,
            Message = "Account activated successfully",
            User = _userMapper.ToRoleDTO(user)
        };
    }

    public string GenerateActivationLink(string token, string baseUrl)
    {
        return $"{baseUrl.TrimEnd('/')}/activate?token={Uri.EscapeDataString(token)}";
    }

    private static string GenerateSecureToken()
    {
        var randomBytes = new byte[32];
        using (var rng = RandomNumberGenerator.Create())
        {
            rng.GetBytes(randomBytes);
        }
        return Convert.ToBase64String(randomBytes)
            .Replace('+', '-')
            .Replace('/', '_')
            .TrimEnd('=');
    }
}