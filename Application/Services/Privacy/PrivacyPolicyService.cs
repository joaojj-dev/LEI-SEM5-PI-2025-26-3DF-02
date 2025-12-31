using Application.DTO.Privacy;
using Domain.IRepository;
using Domain.Model;

namespace Application.Services.Privacy;

public class PrivacyPolicyService : IPrivacyPolicyService
{
    private readonly IPrivacyPolicyRepository _policyRepository;
    private readonly IPolicyAcknowledgementRepository _ackRepository;

    public PrivacyPolicyService(
        IPrivacyPolicyRepository policyRepository,
        IPolicyAcknowledgementRepository ackRepository)
    {
        _policyRepository = policyRepository;
        _ackRepository = ackRepository;
    }

    public async Task<PrivacyPolicyDTO?> GetCurrentAsync()
    {
        var current = await _policyRepository.GetCurrentAsync();
        return current == null ? null : ToDto(current);
    }

    public async Task<IEnumerable<PrivacyPolicyDTO>> GetHistoryAsync(bool includeArchived = false)
    {
        var history = await _policyRepository.GetHistoryAsync(includeArchived);
        return history.Select(ToDto);
    }

    public async Task<PrivacyPolicyDTO> PublishAsync(string version, string content, string? summary, string? createdBy, string? pdfFileName = null, string? pdfContentType = null, byte[]? pdfData = null)
    {
        // Archive existing current policies
        await _policyRepository.ArchiveAllAsync();

        var policy = new PrivacyPolicy(version, content, summary, createdBy, null, pdfFileName: pdfFileName, pdfContentType: pdfContentType, pdfData: pdfData);
        await _policyRepository.AddAsync(policy);
        await _policyRepository.SaveChangesAsync();

        var saved = await _policyRepository.GetCurrentAsync();
        return ToDto(saved ?? policy);
    }

    public async Task AcknowledgeAsync(long policyId, string userExternalId, string? userEmail)
    {
        var existing = await _ackRepository.GetAsync(policyId, userExternalId);
        if (existing != null) return;

        var ack = new PolicyAcknowledgement(policyId, userExternalId, userEmail);
        await _ackRepository.AddAsync(ack);
        await _ackRepository.SaveChangesAsync();
    }

    public async Task<PrivacyPolicyStatusDTO?> GetStatusAsync(string userExternalId, string? userEmail)
    {
        var current = await _policyRepository.GetCurrentAsync();
        if (current == null) return null;

        var ack = await _ackRepository.GetAsync(current.Id, userExternalId);
        return new PrivacyPolicyStatusDTO
        {
            CurrentVersion = current.Version,
            PublishedAt = current.PublishedAt,
            RequiresAcknowledgement = ack == null
        };
    }

    public async Task<(byte[] content, string contentType, string fileName)?> GetCurrentPdfAsync()
    {
        var current = await _policyRepository.GetCurrentAsync();
        if (current == null || current.PdfData == null || current.PdfData.Length == 0)
            return null;

        var ct = string.IsNullOrWhiteSpace(current.PdfContentType) ? "application/pdf" : current.PdfContentType;
        var name = string.IsNullOrWhiteSpace(current.PdfFileName) ? $"privacy-policy-{current.Version}.pdf" : current.PdfFileName;
        return (current.PdfData, ct, name);
    }

    public async Task<(byte[] content, string contentType, string fileName)?> GetPdfByIdAsync(long id)
    {
        var policy = await _policyRepository.GetByIdAsync(id);
        if (policy == null || policy.PdfData == null || policy.PdfData.Length == 0)
            return null;

        var ct = string.IsNullOrWhiteSpace(policy.PdfContentType) ? "application/pdf" : policy.PdfContentType;
        var name = string.IsNullOrWhiteSpace(policy.PdfFileName) ? $"privacy-policy-{policy.Version}.pdf" : policy.PdfFileName;
        return (policy.PdfData, ct, name);
    }

    public async Task ArchiveAsync(long id)
    {
        var policy = await _policyRepository.GetByIdAsync(id);
        if (policy == null) throw new InvalidOperationException("Policy not found");
        if (policy.IsCurrent) throw new InvalidOperationException("Cannot archive the current policy");

        await _policyRepository.ArchiveAsync(id);
        await _policyRepository.SaveChangesAsync();
    }

    public async Task DeleteAsync(long id)
    {
        var policy = await _policyRepository.GetByIdAsync(id);
        if (policy == null) throw new InvalidOperationException("Policy not found");
        if (policy.IsCurrent) throw new InvalidOperationException("Cannot delete the current policy");

        await _policyRepository.DeleteAsync(id);
        await _policyRepository.SaveChangesAsync();
    }

    private static PrivacyPolicyDTO ToDto(PrivacyPolicy policy)
    {
        return new PrivacyPolicyDTO
        {
            Id = policy.Id,
            Version = policy.Version,
            Content = policy.Content,
            Summary = policy.Summary,
            CreatedBy = policy.CreatedBy,
            CreatedAt = policy.CreatedAt,
            PublishedAt = policy.PublishedAt,
            IsCurrent = policy.IsCurrent,
            IsArchived = policy.IsArchived,
            HasPdf = policy.PdfData != null && policy.PdfData.Length > 0,
            PdfFileName = policy.PdfFileName
        };
    }
}
