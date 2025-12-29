namespace Application.Services.EmailService;

/// <summary>
/// Service for sending emails.
/// US 3.2.6: Send activation link emails.
/// </summary>
public interface IEmailService
{
    /// <summary>
    /// Send activation email to user with activation link.
    /// </summary>
    /// <param name="toEmail">Recipient email</param>
    /// <param name="userName">User's name</param>
    /// <param name="activationLink">Complete activation link URL</param>
    /// <returns>True if email sent successfully</returns>
    Task<bool> SendActivationEmailAsync(string toEmail, string userName, string activationLink);

    /// <summary>
    /// Send acknowledgement email for a data rights request (GDPR).
    /// </summary>
    Task<bool> SendDataRightsAcknowledgementAsync(string toEmail, string requestType, string? contactName, string? details);
}

