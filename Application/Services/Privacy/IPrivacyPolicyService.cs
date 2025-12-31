using Application.DTO.Privacy;

namespace Application.Services.Privacy;

public interface IPrivacyPolicyService
{
    Task<PrivacyPolicyDTO?> GetCurrentAsync();
    Task<IEnumerable<PrivacyPolicyDTO>> GetHistoryAsync(bool includeArchived = false);
    Task<PrivacyPolicyDTO> PublishAsync(
        string version,
        string content,
        string? summary,
        string? createdBy,
        string? pdfFileName = null,
        string? pdfContentType = null,
        byte[]? pdfData = null);
    Task AcknowledgeAsync(long policyId, string userExternalId, string? userEmail);
    Task<PrivacyPolicyStatusDTO?> GetStatusAsync(string userExternalId, string? userEmail);
    Task<(byte[] content, string contentType, string fileName)?> GetCurrentPdfAsync();
    Task<(byte[] content, string contentType, string fileName)?> GetPdfByIdAsync(long id);
    Task ArchiveAsync(long id);
    Task DeleteAsync(long id);
}
