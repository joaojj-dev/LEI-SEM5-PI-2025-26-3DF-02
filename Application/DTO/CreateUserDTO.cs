namespace Application.DTO;

/// <summary>
/// DTO for creating a new user.
/// </summary>
public class CreateUserDTO
{
    public string ExternalId { get; set; }
    public string Email { get; set; }
    public string? Name { get; set; }
    public string Role { get; set; }
    public bool IsActive { get; set; } = false;
}
