namespace DataModel.Model;

using Domain.Model;
using System.ComponentModel.DataAnnotations;

/// <summary>
/// Data model for ActivationToken entity - maps to database table.
/// US 3.2.6: Secure user activation via link.
/// </summary>
public class ActivationTokenDataModel
{
    public long Id { get; set; }

    [Required]
    [MaxLength(255)]
    public string Token { get; set; }

    [Required]
    public long UserId { get; set; }

    [Required]
    [MaxLength(255)]
    public string UserExternalId { get; set; }

    [Required]
    public DateTime ExpiresAt { get; set; }

    public bool IsConsumed { get; set; }

    public DateTime? ConsumedAt { get; set; }

    public DateTime CreatedAt { get; set; }

    public ActivationTokenDataModel() { }

    public ActivationTokenDataModel(ActivationToken token)
    {
        Id = token.Id;
        Token = token.Token;
        UserId = token.UserId;
        UserExternalId = token.UserExternalId;
        ExpiresAt = token.ExpiresAt;
        IsConsumed = token.IsConsumed;
        ConsumedAt = token.ConsumedAt;
        CreatedAt = token.CreatedAt;
    }

    /// <summary>
    /// Convert DataModel to Domain model.
    /// </summary>
    public ActivationToken ToDomain()
    {
        var token = new ActivationToken(Token, UserId, UserExternalId, ExpiresAt);

        // Use reflection to set the Id and other private fields
        var idProperty = typeof(ActivationToken).GetProperty(nameof(Id));
        idProperty?.SetValue(token, Id);

        var isConsumedField = typeof(ActivationToken).GetProperty(nameof(IsConsumed));
        isConsumedField?.SetValue(token, IsConsumed);

        var consumedAtField = typeof(ActivationToken).GetProperty(nameof(ConsumedAt));
        consumedAtField?.SetValue(token, ConsumedAt);

        var createdAtField = typeof(ActivationToken).GetProperty(nameof(CreatedAt));
        createdAtField?.SetValue(token, CreatedAt);

        return token;
    }
}

