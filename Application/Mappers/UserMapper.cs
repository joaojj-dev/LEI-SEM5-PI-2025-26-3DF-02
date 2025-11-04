namespace Application.Mappers;

using Application.DTO;
using Domain.Model;

/// <summary>
/// Mapper for User domain model to DTOs.
/// </summary>
public class UserMapper
{
    /// <summary>
    /// Maps User domain model to UserRoleDTO.
    /// Includes permissions based on role.
    /// </summary>
    public UserRoleDTO ToRoleDTO(User user)
    {
        return new UserRoleDTO
        {
            UserId = user.Id,
            ExternalId = user.ExternalId,
            Email = user.Email,
            Name = user.Name,
            Role = user.Role.ToString(),
            IsActive = user.IsActive,
            Permissions = GetPermissionsForRole(user.Role)
        };
    }

    /// <summary>
    /// Define permissions based on role.
    /// This can be extended or moved to a separate authorization service.
    /// </summary>
    private List<string> GetPermissionsForRole(UserRole role)
    {
        return role switch
        {
            UserRole.Admin => new List<string>
            {
                "manage_users",
                "manage_organizations",
                "manage_vessels",
                "manage_docks",
                "manage_staff",
                "view_all",
                "edit_all",
                "delete_all"
            },
            UserRole.Manager => new List<string>
            {
                "view_all",
                "edit_staff",
                "edit_vessels",
                "edit_docks",
                "approve_notifications"
            },
            UserRole.HR => new List<string>
            {
                "view_staff",
                "edit_staff",
                "manage_qualifications",
                "view_organizations"
            },
            UserRole.Employee => new List<string>
            {
                "view_own_profile",
                "view_vessels",
                "view_docks",
                "create_notifications"
            },
            UserRole.Viewer => new List<string>
            {
                "view_vessels",
                "view_docks",
                "view_notifications"
            },
            _ => new List<string>()
        };
    }

    /// <summary>
    /// Maps CreateUserDTO to User domain model.
    /// </summary>
    public User ToDomain(CreateUserDTO dto)
    {
        if (!Enum.TryParse<UserRole>(dto.Role, out var userRole))
        {
            throw new ArgumentException($"Invalid role: {dto.Role}");
        }

        return new User(dto.ExternalId, dto.Email, dto.Name, userRole, dto.IsActive);
    }
}

