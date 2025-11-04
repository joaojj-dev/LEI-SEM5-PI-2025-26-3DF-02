namespace DataModel.Model;

using Domain.Model;
using System.ComponentModel.DataAnnotations;

/// <summary>
/// Data model for User entity - maps to database table.
/// </summary>
public class UserDataModel
{
    public long Id { get; set; }

    [Required]
    [MaxLength(255)]
    public string ExternalId { get; set; }

    [Required]
    [MaxLength(255)]
    public string Email { get; set; }

    [MaxLength(200)]
    public string? Name { get; set; }

    [Required]
    public string Role { get; set; } // Stored as string in DB

    public bool IsActive { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }

    public UserDataModel() { }

    public UserDataModel(User user)
    {
        Id = user.Id;
        ExternalId = user.ExternalId;
        Email = user.Email;
        Name = user.Name;
        Role = user.Role.ToString();
        IsActive = user.IsActive;
        CreatedAt = user.CreatedAt;
        UpdatedAt = user.UpdatedAt;
    }

    /// <summary>
    /// Convert DataModel to Domain model.
    /// </summary>
    public User ToDomain()
    {
        if (!Enum.TryParse<UserRole>(Role, out var userRole))
        {
            throw new InvalidOperationException($"Invalid role value: {Role}");
        }

        var user = new User(ExternalId, Email, Name, userRole, IsActive);
        
        // Use reflection to set the Id and audit dates (since they're auto-managed)
        var idProperty = typeof(User).GetProperty(nameof(Id));
        idProperty?.SetValue(user, Id);

        return user;
    }
}

