namespace Application.Services.EmailService;

using System.Net;
using System.Net.Mail;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

/// <summary>
/// Email service implementation using SMTP.
/// US 3.2.6: Send activation emails.
/// </summary>
public class EmailService : IEmailService
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<EmailService> _logger;

    public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
    {
        _configuration = configuration ?? throw new ArgumentNullException(nameof(configuration));
        _logger = logger ?? throw new ArgumentNullException(nameof(logger));
    }

    /// <summary>
    /// Send activation email to user.
    /// </summary>
    public async Task<bool> SendActivationEmailAsync(string toEmail, string userName, string activationLink)
    {
        try
        {
            var smtpHost = _configuration["Email:SmtpHost"];
            var smtpPort = int.Parse(_configuration["Email:SmtpPort"] ?? "587");
            var smtpUser = _configuration["Email:SmtpUser"];
            var smtpPassword = _configuration["Email:SmtpPassword"];
            var fromEmail = _configuration["Email:FromEmail"];
            var fromName = _configuration["Email:FromName"] ?? "Absantee System";

            // Validação: SMTP deve estar configurado
            if (string.IsNullOrWhiteSpace(smtpHost))
            {
                _logger.LogError("SMTP configuration is missing. Cannot send email to {Email}", toEmail);
                _logger.LogError("Email Configuration Status:");
                _logger.LogError("   SmtpHost: {Host}", string.IsNullOrWhiteSpace(smtpHost) ? "NOT SET" : smtpHost);
                _logger.LogError("   SmtpUser: {User}", string.IsNullOrWhiteSpace(smtpUser) ? "NOT SET" : "***configured***");
                _logger.LogError("   FromEmail: {From}", string.IsNullOrWhiteSpace(fromEmail) ? "NOT SET" : fromEmail);
                return false;
            }

            _logger.LogInformation("Preparing to send activation email to {Email}", toEmail);
            _logger.LogDebug("   SMTP Server: {SmtpHost}:{SmtpPort}", smtpHost, smtpPort);
            _logger.LogDebug("   From: {FromEmail} ({FromName})", fromEmail, fromName);
            _logger.LogDebug("   Authentication: {Auth}", string.IsNullOrWhiteSpace(smtpUser) ? "No" : "Yes");

            // Suporta SMTP com ou sem autenticação
            var smtpClient = new SmtpClient(smtpHost, smtpPort);

            // Se tiver credenciais, usa autenticação
            if (!string.IsNullOrWhiteSpace(smtpUser) && !string.IsNullOrWhiteSpace(smtpPassword))
            {
                smtpClient.EnableSsl = true;
                smtpClient.Credentials = new NetworkCredential(smtpUser, smtpPassword);
            }
            else
            {
                // Sem autenticação (para MailHog, Papercut, etc)
                smtpClient.EnableSsl = false;
                smtpClient.UseDefaultCredentials = false;
            }

            using (smtpClient)
            {
                var mailMessage = new MailMessage
                {
                    From = new MailAddress(fromEmail, fromName),
                    Subject = "Activate Your Absantee Account",
                    Body = BuildActivationEmailHtml(userName, activationLink),
                    IsBodyHtml = true
                };

                mailMessage.To.Add(toEmail);

                await smtpClient.SendMailAsync(mailMessage);

                _logger.LogInformation("Activation email sent successfully to {Email}", toEmail);
            }

            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send activation email to {Email}. Error: {ErrorMessage}", toEmail, ex.Message);
            // Return false instead of throwing - don't block user creation if email fails
            return false;
        }
    }

    public async Task<bool> SendDataRightsAcknowledgementAsync(string toEmail, string requestType, string? contactName, string? details)
    {
        try
        {
            var smtpHost = _configuration["Email:SmtpHost"];
            var smtpPort = int.Parse(_configuration["Email:SmtpPort"] ?? "587");
            var smtpUser = _configuration["Email:SmtpUser"];
            var smtpPassword = _configuration["Email:SmtpPassword"];
            var fromEmail = _configuration["Email:FromEmail"];
            var fromName = _configuration["Email:FromName"] ?? "Absantee System";

            if (string.IsNullOrWhiteSpace(smtpHost))
            {
                _logger.LogError("SMTP configuration is missing. Cannot send data-rights ack to {Email}", toEmail);
                return false;
            }

            var smtpClient = new SmtpClient(smtpHost, smtpPort);
            if (!string.IsNullOrWhiteSpace(smtpUser) && !string.IsNullOrWhiteSpace(smtpPassword))
            {
                smtpClient.EnableSsl = true;
                smtpClient.Credentials = new NetworkCredential(smtpUser, smtpPassword);
            }
            else
            {
                smtpClient.EnableSsl = false;
                smtpClient.UseDefaultCredentials = false;
            }

            using (smtpClient)
            {
                var mailMessage = new MailMessage
                {
                    From = new MailAddress(fromEmail, fromName),
                    Subject = "We received your data rights request",
                    Body = BuildDataRightsAckHtml(contactName, requestType, details),
                    IsBodyHtml = true
                };
                mailMessage.To.Add(toEmail);
                await smtpClient.SendMailAsync(mailMessage);
                _logger.LogInformation("Data rights acknowledgement email sent to {Email}", toEmail);
            }

            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send data rights ack email to {Email}: {Error}", toEmail, ex.Message);
            return false;
        }
    }

    /// <summary>
    /// Build HTML email body for activation.
    /// </summary>
    private string BuildActivationEmailHtml(string userName, string activationLink)
    {
        return $@"
<!DOCTYPE html>
<html>
<head>
    <meta charset='UTF-8'>
    <style>
        body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
        .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
        .header {{ background-color: #4CAF50; color: white; padding: 20px; text-align: center; }}
        .content {{ background-color: #f9f9f9; padding: 30px; border: 1px solid #ddd; }}
        .button {{
            display: inline-block;
            background-color: #4CAF50;
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 5px;
            margin: 20px 0;
        }}
        .footer {{ text-align: center; padding: 20px; color: #666; font-size: 12px; }}
    </style>
</head>
<body>
    <div class='container'>
        <div class='header'>
            <h1>🚢 Welcome to Absantee</h1>
        </div>
        <div class='content'>
            <h2>Hello {userName}!</h2>
            <p>Your account has been created successfully. To start using the Absantee system, please activate your account by clicking the button below:</p>

            <div style='text-align: center;'>
                <a href='{activationLink}' class='button'>Activate My Account</a>
            </div>

            <p>Or copy and paste this link into your browser:</p>
            <p style='word-break: break-all; background-color: #fff; padding: 10px; border: 1px solid #ddd;'>{activationLink}</p>

            <p><strong>Important:</strong> This activation link will expire in <strong>24 hours</strong>.</p>

            <p>If you did not request this account, please ignore this email.</p>
        </div>
        <div class='footer'>
            <p>© 2025 Absantee - Port Management System</p>
            <p>This is an automated email. Please do not reply.</p>
        </div>
    </div>
</body>
</html>";
    }

    private string BuildDataRightsAckHtml(string? contactName, string requestType, string? details)
    {
        var safeName = string.IsNullOrWhiteSpace(contactName) ? "there" : contactName;
        var safeDetails = string.IsNullOrWhiteSpace(details) ? "No additional details were provided." : details;
        var safeRequestId = Guid.NewGuid().ToString("N").Substring(0, 10); // short ref for convenience
        return $@"
<!DOCTYPE html>
<html>
<head>
    <meta charset='UTF-8'>
    <style>
        body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #111827; background: #f7f9fc; }}
        .container {{ max-width: 640px; margin: 0 auto; padding: 20px; }}
        .card {{ background: #ffffff; border: 1px solid #e5e7eb; padding: 22px; border-radius: 12px; box-shadow: 0 10px 30px rgba(15,23,42,0.08); }}
        .badge {{ display: inline-block; padding: 6px 12px; background: #eef2ff; color: #312e81; border-radius: 999px; font-weight: 700; }}
        .meta {{ color: #6b7280; font-size: 14px; margin: 4px 0 0; }}
        h2 {{ margin-top: 0; color: #111827; }}
        a.button {{ display: inline-block; margin-top: 12px; padding: 10px 16px; background: linear-gradient(120deg,#4c6fff,#7c3aed); color: #fff; text-decoration: none; border-radius: 10px; font-weight: 700; }}
        .footer {{ color: #6b7280; font-size: 12px; text-align: center; margin-top: 12px; }}
    </style>
</head>
<body>
    <div class='container'>
        <h2>We received your data rights request</h2>
        <div class='card'>
            <p>Hi {safeName},</p>
            <p>We have logged your GDPR data rights request and will process it promptly.</p>
            <p class='badge'>Type: {requestType}</p>
            <p><strong>Reference:</strong> {safeRequestId}</p>
            <p><strong>Details:</strong><br/>{safeDetails}</p>
            <p><strong>Next steps & SLA:</strong> We typically respond within 30 days and may ask for identity verification if needed.</p>
            <p>If you have questions, contact us at <a href='mailto:support@absantee.example'>support@absantee.example</a>.</p>
            <p class='meta'>Current Privacy Policy: available in the app footer.</p>
        </div>
        <div class='footer'>
            This is an automated acknowledgement from the Absantee system. If you did not submit this request, please ignore this email.
        </div>
    </div>
</body>
</html>";
    }
}
