namespace Domain.IRepository;

using Domain.Model;

/// <summary>
/// Repository interface for ActivationToken entity operations.
/// US 3.2.6: Secure user activation via link.
/// </summary>
public interface IActivationTokenRepository
{
    /// <summary>
    /// Get an activation token by its token string.
    /// </summary>
    Task<ActivationToken?> GetByTokenAsync(string token);

    /// <summary>
    /// Get all tokens for a specific user (for admin/diagnostics).
    /// </summary>
    Task<IEnumerable<ActivationToken>> GetByUserIdAsync(long userId);

    /// <summary>
    /// Add a new activation token.
    /// </summary>
    Task<ActivationToken> AddAsync(ActivationToken token);

    /// <summary>
    /// Update an existing token (e.g., marking as consumed).
    /// </summary>
    Task<ActivationToken> UpdateAsync(ActivationToken token);

    /// <summary>
    /// Delete expired tokens (cleanup job).
    /// </summary>
    Task<int> DeleteExpiredTokensAsync();
}

