namespace Domain.Model;

/// <summary>
/// Represents a published Privacy Policy with versioning and timestamps.
/// </summary>
public class PrivacyPolicy
{
    public long Id { get; set; }
    public string Version { get; private set; } = null!;
    public string Content { get; private set; } = null!;
    public string? PdfFileName { get; private set; }
    public string? PdfContentType { get; private set; }
    public byte[]? PdfData { get; private set; }
    public string? Summary { get; private set; }
    public string? CreatedBy { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime PublishedAt { get; private set; }
    public bool IsCurrent { get; private set; }
    public bool IsArchived { get; private set; }

    private PrivacyPolicy() { }

    public PrivacyPolicy(
        string version,
        string content,
        string? summary,
        string? createdBy,
        DateTime? publishedAt = null,
        string? pdfFileName = null,
        string? pdfContentType = null,
        byte[]? pdfData = null)
    {
        if (string.IsNullOrWhiteSpace(version))
            throw new ArgumentException("Version is required", nameof(version));
        if (string.IsNullOrWhiteSpace(content) && (pdfData == null || pdfData.Length == 0))
            throw new ArgumentException("Content or PDF is required", nameof(content));

        Version = version;
        Content = content;
        Summary = summary;
        CreatedBy = createdBy;
        CreatedAt = DateTime.UtcNow;
        PublishedAt = publishedAt ?? DateTime.UtcNow;
        IsCurrent = true;
        IsArchived = false;
        PdfFileName = pdfFileName;
        PdfContentType = pdfContentType;
        PdfData = pdfData;
    }

    public void MarkAsCurrent()
    {
        IsCurrent = true;
        IsArchived = false;
    }

    public void Archive()
    {
        IsCurrent = false;
        IsArchived = true;
    }
}
