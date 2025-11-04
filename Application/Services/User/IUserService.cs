namespace Application.Services.User;

using Application.DTO;

/// <summary>
/// Service interface for user authentication and authorization operations.
/// Implements business logic for US 3.2.1 and US 3.2.2.
/// </summary>
public interface IUserService
{
    /// <summary>
    /// Get user role and permissions by external ID (from Keycloak token).
    /// US 3.2.2: Load internal authorization role after authentication.
    /// </summary>
    /// <param name="externalId">The external ID from IAM provider (sub claim)</param>
    /// <returns>UserRoleDTO with role and permissions, or null if not found</returns>
    Task<UserRoleDTO?> GetUserRoleByExternalIdAsync(string externalId);

    /// <summary>
    /// Get user role by email.
    /// </summary>
    Task<UserRoleDTO?> GetUserRoleByEmailAsync(string email);

    /// <summary>
    /// Create a new user in the system.
    /// Called when a user authenticates for the first time via IAM.
    /// </summary>
    Task<UserRoleDTO> CreateUserAsync(CreateUserDTO createUserDto);

    /// <summary>
    /// Update user's role.
    /// </summary>
    Task<UserRoleDTO> UpdateUserRoleAsync(string externalId, string newRole);

    /// <summary>
    /// Activate a user.
    /// </summary>
    Task ActivateUserAsync(string externalId);

    /// <summary>
    /// Deactivate a user.
    /// </summary>
    Task DeactivateUserAsync(string externalId);

    /// <summary>
    /// Check if user exists by external ID.
    /// </summary>
    Task<bool> UserExistsAsync(string externalId);
}

