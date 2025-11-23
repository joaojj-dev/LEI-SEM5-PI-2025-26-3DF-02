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
            UserRole.PortAuthorityOfficer => new List<string>
            {
                "manage_vessel_types",
                "manage_vessels",
                "manage_docks",
                "manage_storage_areas",
                "manage_shipping_agents",
                "manage_representatives",
                "approve_visit_notifications"
            },
            UserRole.ShippingAgentRepresentative => new List<string>
            {
                "create_visit_notifications",
                "update_visit_notifications",
                "view_own_notifications"
            },
            UserRole.LogisticsOperator => new List<string>
            {
                "manage_staff",
                "manage_physical_resources",
                "manage_qualifications",
                "run_scheduling",
                "view_schedules"
            },
            UserRole.Admin => new List<string>
            {
                "manage_all",
                "view_all"
            },
            UserRole.Viewer => new List<string>
            {
                "view_vessel_types",
                "view_vessels",
                "view_docks",
                "view_storage_areas"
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

