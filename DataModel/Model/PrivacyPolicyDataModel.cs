using Domain.Model;

namespace DataModel.Model;

/// <summary>
/// EF data model for privacy policies.
/// </summary>
public class PrivacyPolicyDataModel
{
    public long Id { get; set; }
    public string Version { get; set; } = null!;
    public string Content { get; set; } = null!;
    public string? Summary { get; set; }
    public string? CreatedBy { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime PublishedAt { get; set; }
    public bool IsCurrent { get; set; }
    public bool IsArchived { get; set; }
    public string? PdfFileName { get; set; }
    public string? PdfContentType { get; set; }
    public byte[]? PdfData { get; set; }

    public PrivacyPolicyDataModel() { }

    public PrivacyPolicyDataModel(PrivacyPolicy policy)
    {
        Id = policy.Id;
        Version = policy.Version;
        Content = policy.Content;
        Summary = policy.Summary;
        CreatedBy = policy.CreatedBy;
        CreatedAt = policy.CreatedAt;
        PublishedAt = policy.PublishedAt;
        IsCurrent = policy.IsCurrent;
        IsArchived = policy.IsArchived;
        PdfFileName = policy.PdfFileName;
        PdfContentType = policy.PdfContentType;
        PdfData = policy.PdfData;
    }

    public PrivacyPolicy ToDomain()
    {
        var policy = new PrivacyPolicy(Version, Content, Summary, CreatedBy, PublishedAt, PdfFileName, PdfContentType, PdfData);
        typeof(PrivacyPolicy).GetProperty(nameof(PrivacyPolicy.Id))?.SetValue(policy, Id);
        typeof(PrivacyPolicy).GetProperty(nameof(PrivacyPolicy.CreatedAt))?.SetValue(policy, CreatedAt);
        typeof(PrivacyPolicy).GetProperty(nameof(PrivacyPolicy.IsCurrent))?.SetValue(policy, IsCurrent);
        typeof(PrivacyPolicy).GetProperty(nameof(PrivacyPolicy.IsArchived))?.SetValue(policy, IsArchived);
        return policy;
    }
}
