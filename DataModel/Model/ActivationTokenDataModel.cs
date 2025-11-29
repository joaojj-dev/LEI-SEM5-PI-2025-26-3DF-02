namespace DataModel.Model;

using System;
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
    /// Uses reflection to bypass constructor validation so expired/consumed tokens can be materialized.
    /// </summary>
    public ActivationToken ToDomain()
    {
        var token = (ActivationToken)Activator.CreateInstance(typeof(ActivationToken), nonPublic: true)!;

        void Set(string propertyName, object? value)
        {
            typeof(ActivationToken).GetProperty(propertyName)?.SetValue(token, value);
        }

        Set(nameof(Id), Id);
        Set(nameof(Token), Token);
        Set(nameof(UserId), UserId);
        Set(nameof(UserExternalId), UserExternalId);
        Set(nameof(ExpiresAt), ExpiresAt);
        Set(nameof(IsConsumed), IsConsumed);
        Set(nameof(ConsumedAt), ConsumedAt);
        Set(nameof(CreatedAt), CreatedAt);

        return token;
    }
}

