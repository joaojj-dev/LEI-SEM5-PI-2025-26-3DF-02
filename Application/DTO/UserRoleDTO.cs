namespace Application.DTO;

/// <summary>
/// DTO for user role and authorization information.
/// Returned to the frontend after authentication to determine permissions.
/// </summary>
public class UserRoleDTO
{
    public long UserId { get; set; }
    public string ExternalId { get; set; }
    public string Email { get; set; }
    public string? Name { get; set; }
    public string Role { get; set; }
    public bool IsActive { get; set; }
    public List<string> Permissions { get; set; } = new();
    public string? PrivacyPolicyVersion { get; set; }
    public bool RequiresPrivacyAcknowledgement { get; set; }
}
