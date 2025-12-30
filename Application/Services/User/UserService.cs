namespace Application.Services.User
{
    using System;
    using Application.DTO;
    using Application.Mappers;
    using Application.Services.Privacy;
    using Domain.IRepository;
    using Domain.Model;
    using Microsoft.Extensions.Logging;

    /// <summary>
    /// Service implementation for user authentication and authorization.
    /// Implements US 3.2.1 and US 3.2.2.
    /// </summary>
    public class UserService : IUserService
    {
        private readonly IUserRepository _userRepository;
        private readonly UserMapper _userMapper;
        private readonly ILogger<UserService> _logger;
        private readonly IPrivacyPolicyService _privacyPolicyService;

        public UserService(IUserRepository userRepository, UserMapper userMapper, ILogger<UserService> logger, IPrivacyPolicyService privacyPolicyService)
        {
            _userRepository = userRepository ?? throw new ArgumentNullException(nameof(userRepository));
            _userMapper = userMapper ?? throw new ArgumentNullException(nameof(userMapper));
            _logger = logger ?? throw new ArgumentNullException(nameof(logger));
            _privacyPolicyService = privacyPolicyService ?? throw new ArgumentNullException(nameof(privacyPolicyService));
        }

        /// <summary>
        /// US 3.2.2: Get user role and permissions after IAM authentication.
        /// If user does not exist, create a new record with default "Viewer" role.
        /// </summary>
        public async Task<UserRoleDTO?> GetUserRoleByExternalIdAsync(string externalId, string? emailFromToken = null, string? nameFromToken = null, IEnumerable<string>? externalRoles = null)
        {
            if (string.IsNullOrWhiteSpace(externalId))
                throw new ArgumentException("External ID cannot be empty", nameof(externalId));

            var rolesList = externalRoles?.ToList();

            _logger.LogInformation("Fetching user by ExternalId: {ExternalId}", externalId);

            var user = await _userRepository.GetByExternalIdAsync(externalId);

            if (user == null)
            {
                _logger.LogWarning("User {ExternalId} not found in DB. Creating default entry with IAM details...", externalId);

                // Prefer email/name coming from the IAM token so the profile shows real data.
                var resolvedEmail = !string.IsNullOrWhiteSpace(emailFromToken)
                    ? emailFromToken
                    : $"unknown-{externalId}@auto.local";

                var resolvedName = !string.IsNullOrWhiteSpace(nameFromToken)
                    ? nameFromToken
                    : (!string.IsNullOrWhiteSpace(emailFromToken)
                        ? emailFromToken.Split('@')[0]
                        : "New User");

                // Determine initial role from external roles (if provided)
                var initialRole = UserRole.Viewer;
                if (rolesList != null)
                {
                    if (rolesList.Contains("admin", StringComparer.OrdinalIgnoreCase))
                    {
                        initialRole = UserRole.Admin;
                    }
                    else if (rolesList.Contains("logistics_operator", StringComparer.OrdinalIgnoreCase))
                    {
                        initialRole = UserRole.LogisticsOperator;
                    }
                    else if (rolesList.Contains("port_authority", StringComparer.OrdinalIgnoreCase))
                    {
                        initialRole = UserRole.PortAuthorityOfficer;
                    }
                    else if (rolesList.Contains("shipping_agent", StringComparer.OrdinalIgnoreCase))
                    {
                        initialRole = UserRole.ShippingAgentRepresentative;
                    }
                }

                // Automatically create user with default Viewer role (on first login)
                var newUser = new User(
                    externalId,
                    email: resolvedEmail,
                    name: resolvedName,
                    role: initialRole,
                    isActive: true
                );

                user = await _userRepository.AddAsync(newUser);
                _logger.LogInformation("Created new user record for {ExternalId} ({Email}) with role {Role}", externalId, resolvedEmail, initialRole);
            }
            else
            {
                // Keep email/name in sync with IAM when they differ
                if (!string.IsNullOrWhiteSpace(emailFromToken))
                {
                    var shouldUpdateEmail = !string.Equals(user.Email, emailFromToken, StringComparison.OrdinalIgnoreCase);
                    var shouldUpdateName = !string.IsNullOrWhiteSpace(nameFromToken) && nameFromToken != user.Name;

                    if (shouldUpdateEmail || shouldUpdateName)
                    {
                        user.UpdateProfile(
                            emailFromToken,
                            shouldUpdateName ? nameFromToken : user.Name
                        );

                        user = await _userRepository.UpdateAsync(user);
                        _logger.LogInformation("Updated IAM profile info for {ExternalId}. EmailChanged={EmailChanged}, NameChanged={NameChanged}", externalId, shouldUpdateEmail, shouldUpdateName);
                    }
                }

                // Auto-promote Viewer to Admin if external role says so (fixes existing users created as Viewer)
                if (user.Role == UserRole.Viewer && rolesList != null && rolesList.Contains("admin", StringComparer.OrdinalIgnoreCase))
                {
                    _logger.LogInformation("Auto-promoting user {ExternalId} from Viewer to Admin based on external role", externalId);
                    user.UpdateRole(UserRole.Admin);
                    await _userRepository.UpdateAsync(user);
                }
            }

            if (!user.IsActive)
            {
                _logger.LogWarning("User {ExternalId} is inactive.", externalId);
                return null;
            }

            var dto = _userMapper.ToRoleDTO(user);

            // Enrich with privacy policy status for notification purposes
            var policyStatus = await _privacyPolicyService.GetStatusAsync(user.ExternalId, user.Email);
            if (policyStatus != null)
            {
                dto.PrivacyPolicyVersion = policyStatus.CurrentVersion;
                dto.RequiresPrivacyAcknowledgement = policyStatus.RequiresAcknowledgement;
            }

            return dto;
        }

        /// <summary>
        /// Retrieve user by email (used for admin operations).
        /// </summary>
        public async Task<UserRoleDTO?> GetUserRoleByEmailAsync(string email)
        {
            if (string.IsNullOrWhiteSpace(email))
                throw new ArgumentException("Email cannot be empty", nameof(email));

            var user = await _userRepository.GetByEmailAsync(email);
            if (user == null || !user.IsActive)
                return null;

            return _userMapper.ToRoleDTO(user);
        }

        /// <summary>
        /// Create a new user explicitly (Admin only).
        /// </summary>
        public async Task<UserRoleDTO> CreateUserAsync(CreateUserDTO createUserDto)
        {
            if (createUserDto == null)
                throw new ArgumentNullException(nameof(createUserDto));

            if (await _userRepository.ExistsByExternalIdAsync(createUserDto.ExternalId))
                throw new InvalidOperationException($"User with external ID {createUserDto.ExternalId} already exists.");

            var user = _userMapper.ToDomain(createUserDto);
            var createdUser = await _userRepository.AddAsync(user);

            _logger.LogInformation("User {Email} created successfully with role {Role}", user.Email, user.Role);

            return _userMapper.ToRoleDTO(createdUser);
        }

        /// <summary>
        /// Update an existing user's role.
        /// </summary>
        public async Task<UserRoleDTO> UpdateUserRoleAsync(string externalId, string newRole)
        {
            if (string.IsNullOrWhiteSpace(externalId))
                throw new ArgumentException("External ID cannot be empty", nameof(externalId));

            if (!Enum.TryParse<UserRole>(newRole, out var parsedRole))
                throw new ArgumentException($"Invalid role value: {newRole}");

            var user = await _userRepository.GetByExternalIdAsync(externalId);
            if (user == null)
                throw new InvalidOperationException($"User with external ID {externalId} not found.");

            user.UpdateRole(parsedRole);
            var updated = await _userRepository.UpdateAsync(user);

            _logger.LogInformation("Updated role for user {ExternalId} to {Role}", externalId, parsedRole);
            return _userMapper.ToRoleDTO(updated);
        }

        /// <summary>
        /// Activate a user account (Admin only).
        /// </summary>
        public async Task ActivateUserAsync(string externalId)
        {
            if (string.IsNullOrWhiteSpace(externalId))
                throw new ArgumentException("External ID cannot be empty", nameof(externalId));

            var user = await _userRepository.GetByExternalIdAsync(externalId)
                       ?? throw new InvalidOperationException($"User {externalId} not found.");

            user.Activate();
            await _userRepository.UpdateAsync(user);

            _logger.LogInformation("Activated user {ExternalId}", externalId);
        }

        /// <summary>
        /// Deactivate a user account (Admin only).
        /// </summary>
        public async Task DeactivateUserAsync(string externalId)
        {
            if (string.IsNullOrWhiteSpace(externalId))
                throw new ArgumentException("External ID cannot be empty", nameof(externalId));

            var user = await _userRepository.GetByExternalIdAsync(externalId)
                       ?? throw new InvalidOperationException($"User {externalId} not found.");

            user.Deactivate();
            await _userRepository.UpdateAsync(user);

            _logger.LogInformation("Deactivated user {ExternalId}", externalId);
        }

        /// <summary>
        /// Check if a user exists by their IAM external ID.
        /// </summary>
        public async Task<bool> UserExistsAsync(string externalId)
        {
            if (string.IsNullOrWhiteSpace(externalId))
                return false;

            return await _userRepository.ExistsByExternalIdAsync(externalId);
        }

        public async Task<IEnumerable<UserRoleDTO>> GetAllUsersAsync()
        {
            _logger.LogInformation("Fetching all users");
            var users = await _userRepository.GetAllAsync();
            return users.Select(u => _userMapper.ToRoleDTO(u));
        }

        /// <summary>
        /// Delete a user account permanently (Admin only).
        /// </summary>
        public async Task DeleteUserAsync(string externalId)
        {
            if (string.IsNullOrWhiteSpace(externalId))
                throw new ArgumentException("External ID cannot be empty", nameof(externalId));

            var existing = await _userRepository.GetByExternalIdAsync(externalId);
            if (existing == null)
                throw new InvalidOperationException($"User with external ID {externalId} not found.");

            await _userRepository.DeleteByExternalIdAsync(externalId);
            _logger.LogInformation("Deleted user {ExternalId} ({Email})", externalId, existing.Email);
        }
    }
}
