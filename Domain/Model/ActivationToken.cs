namespace Domain.Model;

using System.ComponentModel.DataAnnotations;

/// <summary>
/// US 3.2.6: Represents a secure activation token for user first-access authentication.
/// Links a user to a time-limited activation link sent via email.
/// </summary>
public class ActivationToken
{
    // Database ID (auto-generated)
    public long Id { get; set; }

    // Unique secure token (GUID/random string)
    [Required]
    [MaxLength(255)]
    public string Token { get; private set; }

    // Associated user ID (internal DB ID)
    [Required]
    public long UserId { get; private set; }

    // User's external IAM identifier (for validation on callback)
    [Required]
    [MaxLength(255)]
    public string UserExternalId { get; private set; }

    // Expiration timestamp
    [Required]
    public DateTime ExpiresAt { get; private set; }

    // Whether the token has been consumed (single-use)
    public bool IsConsumed { get; private set; }

    // When the token was consumed
    public DateTime? ConsumedAt { get; private set; }

    // Audit fields
    public DateTime CreatedAt { get; private set; }

    // EF Core constructor
    private ActivationToken() { }

    public ActivationToken(string token, long userId, string userExternalId, DateTime expiresAt)
    {
        if (string.IsNullOrWhiteSpace(token))
            throw new ArgumentException("Token cannot be empty", nameof(token));

        if (string.IsNullOrWhiteSpace(userExternalId))
            throw new ArgumentException("User external ID cannot be empty", nameof(userExternalId));

        if (expiresAt <= DateTime.UtcNow)
            throw new ArgumentException("Expiration must be in the future", nameof(expiresAt));

        Token = token;
        UserId = userId;
        UserExternalId = userExternalId;
        ExpiresAt = expiresAt;
        IsConsumed = false;
        CreatedAt = DateTime.UtcNow;
    }

    /// <summary>
    /// Check if the token is valid (not expired and not consumed).
    /// </summary>
    public bool IsValid()
    {
        return !IsConsumed && DateTime.UtcNow < ExpiresAt;
    }

    /// <summary>
    /// Mark the token as consumed (single-use).
    /// </summary>
    public void Consume()
    {
        if (IsConsumed)
            throw new InvalidOperationException("Token has already been consumed");

        if (!IsValid())
            throw new InvalidOperationException("Token is expired or invalid");

        IsConsumed = true;
        ConsumedAt = DateTime.UtcNow;
    }
}

