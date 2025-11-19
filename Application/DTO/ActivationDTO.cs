namespace Application.DTO;

/// <summary>
/// DTO for activation token data.
/// US 3.2.6: Secure user activation.
/// </summary>
public class ActivationTokenDTO
{
    public long Id { get; set; }
    public string Token { get; set; }
    public long UserId { get; set; }
    public string UserExternalId { get; set; }
    public DateTime ExpiresAt { get; set; }
    public bool IsConsumed { get; set; }
    public DateTime? ConsumedAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public bool IsValid { get; set; }
}

/// <summary>
/// DTO for activation completion result.
/// </summary>
public class ActivationResultDTO
{
    public bool Success { get; set; }
    public string Message { get; set; }
    public string? ErrorCode { get; set; }
    public UserRoleDTO? User { get; set; }
}

