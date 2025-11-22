namespace Domain.IRepository;

using Domain.Model;

/// <summary>
/// Repository interface for User entity operations.
/// </summary>
public interface IUserRepository
{
    /// <summary>
    /// Get a user by their external IAM ID (Keycloak's "sub" claim).
    /// </summary>
    Task<User?> GetByExternalIdAsync(string externalId);

    /// <summary>
    /// Get a user by their email address.
    /// </summary>
    Task<User?> GetByEmailAsync(string email);

    /// <summary>
    /// Get a user by internal database ID.
    /// </summary>
    Task<User?> GetByIdAsync(long id);

    /// <summary>
    /// Add a new user to the repository.
    /// </summary>
    Task<User> AddAsync(User user);

    /// <summary>
    /// Update an existing user.
    /// </summary>
    Task<User> UpdateAsync(User user);

    /// <summary>
    /// Get all users.
    /// </summary>
    Task<IEnumerable<User>> GetAllAsync();

    /// <summary>
    /// Check if a user exists by external ID.
    /// </summary>
    Task<bool> ExistsByExternalIdAsync(string externalId);

    /// <summary>
    /// Permanently remove a user by their external IAM ID.
    /// </summary>
    Task DeleteByExternalIdAsync(string externalId);
}
