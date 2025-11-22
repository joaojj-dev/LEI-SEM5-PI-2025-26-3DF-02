namespace Domain.Model;

using System.ComponentModel.DataAnnotations;

/// <summary>
/// Represents a system user authenticated via IAM (Keycloak).
/// Maps external IAM identity to internal authorization roles.
/// </summary>
public class User
{
    // Database ID (auto-generated)
    public long Id { get; set; }

    // External ID from IAM provider (Keycloak's "sub" claim)
    [Required]
    [MaxLength(255)]
    public string ExternalId { get; private set; }

    // User's email (from IAM token)
    [Required]
    [MaxLength(255)]
    public string Email { get; private set; }

    // User's full name (from IAM token)
    [MaxLength(200)]
    public string? Name { get; private set; }

    // Internal business role
    [Required]
    public UserRole Role { get; private set; }

    // Whether this user's role is active
    public bool IsActive { get; private set; }

    // Audit fields
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    // EF Core constructor
    private User() { }

    public User(string externalId, string email, string? name, UserRole role, bool isActive = true)
    {
        if (string.IsNullOrWhiteSpace(externalId))
            throw new ArgumentException("External ID cannot be empty", nameof(externalId));
        
        if (string.IsNullOrWhiteSpace(email))
            throw new ArgumentException("Email cannot be empty", nameof(email));

        ExternalId = externalId;
        Email = email;
        Name = name;
        Role = role;
        IsActive = isActive;
        CreatedAt = DateTime.UtcNow;
        UpdatedAt = DateTime.UtcNow;
    }

    public void UpdateRole(UserRole newRole)
    {
        Role = newRole;
        UpdatedAt = DateTime.UtcNow;
    }

    public void Activate()
    {
        IsActive = true;
        UpdatedAt = DateTime.UtcNow;
    }

    public void Deactivate()
    {
        IsActive = false;
        UpdatedAt = DateTime.UtcNow;
    }

    public void UpdateProfile(string email, string? name)
    {
        if (string.IsNullOrWhiteSpace(email))
            throw new ArgumentException("Email cannot be empty", nameof(email));

        Email = email;
        Name = name;
        UpdatedAt = DateTime.UtcNow;
    }

    /// <summary>
    /// Update the external ID (used during activation to link Keycloak user)
    /// </summary>
    public void UpdateExternalId(string newExternalId)
    {
        if (string.IsNullOrWhiteSpace(newExternalId))
            throw new ArgumentException("External ID cannot be empty", nameof(newExternalId));

        ExternalId = newExternalId;
        UpdatedAt = DateTime.UtcNow;
    }
}

