namespace Application.DTO;

/// <summary>
/// DTO for updating a user's role (Admin only).
/// </summary>
public class UpdateUserRoleDTO
{
    public string Role { get; set; }
}