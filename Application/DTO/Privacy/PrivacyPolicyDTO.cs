namespace Application.DTO.Privacy;

public class PrivacyPolicyDTO
{
    public long Id { get; set; }
    public string Version { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public string? Summary { get; set; }
    public string? CreatedBy { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime PublishedAt { get; set; }
    public bool IsCurrent { get; set; }
    public bool IsArchived { get; set; }
    public bool HasPdf { get; set; }
    public string? PdfFileName { get; set; }
}

public class PrivacyPolicyStatusDTO
{
    public string CurrentVersion { get; set; } = string.Empty;
    public DateTime PublishedAt { get; set; }
    public bool RequiresAcknowledgement { get; set; }
}
