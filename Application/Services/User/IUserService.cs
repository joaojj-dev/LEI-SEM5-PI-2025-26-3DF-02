namespace Application.Services.User
{
    using Application.DTO;

    /// <summary>
    /// Business logic for authentication and authorization.
    /// Implements US 3.2.1 and 3.2.2.
    /// </summary>
    public interface IUserService
    {
        /// <summary>
        /// US 3.2.2: Load internal role after IAM login.
        /// If user does not exist, it will be created with a default Viewer role.
        /// </summary>
        Task<UserRoleDTO?> GetUserRoleByExternalIdAsync(string externalId, string? email = null, string? name = null, IEnumerable<string>? externalRoles = null);

        /// <summary>
        /// Retrieve user role by email.
        /// </summary>
        Task<UserRoleDTO?> GetUserRoleByEmailAsync(string email);

        /// <summary>
        /// Explicitly create a new user (Admin action).
        /// </summary>
        Task<UserRoleDTO> CreateUserAsync(CreateUserDTO createUserDto);

        /// <summary>
        /// Update a user's internal role (Admin action).
        /// </summary>
        Task<UserRoleDTO> UpdateUserRoleAsync(string externalId, string newRole);

        /// <summary>
        /// Activate a user (Admin action).
        /// </summary>
        Task ActivateUserAsync(string externalId);

        /// <summary>
        /// Deactivate a user (Admin action).
        /// </summary>
        Task DeactivateUserAsync(string externalId);

        /// <summary>
        /// Check if a user exists by IAM external ID.
        /// </summary>
        Task<bool> UserExistsAsync(string externalId);

        Task<IEnumerable<UserRoleDTO>> GetAllUsersAsync();

        /// <summary>
        /// Permanently delete a user (Admin action).
        /// </summary>
        Task DeleteUserAsync(string externalId);
    }
}
