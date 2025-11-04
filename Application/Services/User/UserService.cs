namespace Application.Services.User;

using Application.DTO;
using Application.Mappers;
using Domain.IRepository;
using Domain.Model;

/// <summary>
/// Service implementation for user authentication and authorization.
/// Implements US 3.2.1 and US 3.2.2.
/// </summary>
public class UserService : IUserService
{
    private readonly IUserRepository _userRepository;
    private readonly UserMapper _userMapper;

    public UserService(IUserRepository userRepository, UserMapper userMapper)
    {
        _userRepository = userRepository ?? throw new ArgumentNullException(nameof(userRepository));
        _userMapper = userMapper ?? throw new ArgumentNullException(nameof(userMapper));
    }

    /// <summary>
    /// US 3.2.2: Get user role and permissions after IAM authentication.
    /// </summary>
    public async Task<UserRoleDTO?> GetUserRoleByExternalIdAsync(string externalId)
    {
        if (string.IsNullOrWhiteSpace(externalId))
            throw new ArgumentException("External ID cannot be empty", nameof(externalId));

        var user = await _userRepository.GetByExternalIdAsync(externalId);
        
        if (user == null)
            return null;

        // US 3.2.2 Acceptance Criteria: If user has no role or is inactive, return null
        if (!user.IsActive)
            return null;

        return _userMapper.ToRoleDTO(user);
    }

    public async Task<UserRoleDTO?> GetUserRoleByEmailAsync(string email)
    {
        if (string.IsNullOrWhiteSpace(email))
            throw new ArgumentException("Email cannot be empty", nameof(email));

        var user = await _userRepository.GetByEmailAsync(email);
        
        if (user == null || !user.IsActive)
            return null;

        return _userMapper.ToRoleDTO(user);
    }

    public async Task<UserRoleDTO> CreateUserAsync(CreateUserDTO createUserDto)
    {
        if (createUserDto == null)
            throw new ArgumentNullException(nameof(createUserDto));

        // Check if user already exists
        if (await _userRepository.ExistsByExternalIdAsync(createUserDto.ExternalId))
        {
            throw new InvalidOperationException($"User with external ID {createUserDto.ExternalId} already exists");
        }

        var user = _userMapper.ToDomain(createUserDto);
        var createdUser = await _userRepository.AddAsync(user);

        return _userMapper.ToRoleDTO(createdUser);
    }

    public async Task<UserRoleDTO> UpdateUserRoleAsync(string externalId, string newRole)
    {
        if (string.IsNullOrWhiteSpace(externalId))
            throw new ArgumentException("External ID cannot be empty", nameof(externalId));

        if (!Enum.TryParse<UserRole>(newRole, out var userRole))
            throw new ArgumentException($"Invalid role: {newRole}");

        var user = await _userRepository.GetByExternalIdAsync(externalId);
        if (user == null)
            throw new InvalidOperationException($"User with external ID {externalId} not found");

        user.UpdateRole(userRole);
        var updatedUser = await _userRepository.UpdateAsync(user);

        return _userMapper.ToRoleDTO(updatedUser);
    }

    public async Task ActivateUserAsync(string externalId)
    {
        if (string.IsNullOrWhiteSpace(externalId))
            throw new ArgumentException("External ID cannot be empty", nameof(externalId));

        var user = await _userRepository.GetByExternalIdAsync(externalId);
        if (user == null)
            throw new InvalidOperationException($"User with external ID {externalId} not found");

        user.Activate();
        await _userRepository.UpdateAsync(user);
    }

    public async Task DeactivateUserAsync(string externalId)
    {
        if (string.IsNullOrWhiteSpace(externalId))
            throw new ArgumentException("External ID cannot be empty", nameof(externalId));

        var user = await _userRepository.GetByExternalIdAsync(externalId);
        if (user == null)
            throw new InvalidOperationException($"User with external ID {externalId} not found");

        user.Deactivate();
        await _userRepository.UpdateAsync(user);
    }

    public async Task<bool> UserExistsAsync(string externalId)
    {
        if (string.IsNullOrWhiteSpace(externalId))
            return false;

        return await _userRepository.ExistsByExternalIdAsync(externalId);
    }
}

