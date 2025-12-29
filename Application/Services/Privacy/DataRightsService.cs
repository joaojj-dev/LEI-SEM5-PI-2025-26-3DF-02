using System.Text;
using Application.DTO.Privacy;
using Domain.IRepository;
using Domain.Model;

namespace Application.Services.Privacy;

public class DataRightsService : IDataRightsService
{
    private readonly IDataRightsRequestRepository _requestRepository;
    private readonly IUserRepository _userRepository;
    private readonly Application.Services.EmailService.IEmailService _emailService;

    public DataRightsService(
        IDataRightsRequestRepository requestRepository,
        IUserRepository userRepository,
        Application.Services.EmailService.IEmailService emailService)
    {
        _requestRepository = requestRepository;
        _userRepository = userRepository;
        _emailService = emailService;
    }

    public async Task<DataRightsRequestDTO> CreateForUserAsync(string userExternalId, string userEmail, CreateDataRightsRequestDTO dto)
    {
        var request = new DataRightsRequest(
            dto.RequestType,
            userExternalId,
            userEmail,
            dto.ContactName,
            dto.RequestedFields,
            dto.AdditionalDetails);

        request.Acknowledge();
        var saved = await _requestRepository.AddAsync(request);
        _ = _emailService.SendDataRightsAcknowledgementAsync(userEmail, dto.RequestType.ToString(), dto.ContactName, dto.AdditionalDetails);
        return ToDto(saved);
    }

    public async Task<DataRightsRequestDTO> CreateForNonUserAsync(CreateDataRightsRequestDTO dto)
    {
        var request = new DataRightsRequest(
            dto.RequestType,
            null,
            dto.ContactEmail,
            dto.ContactName,
            dto.RequestedFields,
            dto.AdditionalDetails);

        request.Acknowledge();
        var saved = await _requestRepository.AddAsync(request);
        if (!string.IsNullOrWhiteSpace(dto.ContactEmail))
        {
            _ = _emailService.SendDataRightsAcknowledgementAsync(dto.ContactEmail, dto.RequestType.ToString(), dto.ContactName, dto.AdditionalDetails);
        }
        return ToDto(saved);
    }

    public async Task<IEnumerable<DataRightsRequestDTO>> GetForUserAsync(string userExternalId)
    {
        var list = await _requestRepository.GetByUserAsync(userExternalId);
        return list.Select(ToDto);
    }

    public async Task<(byte[] content, string contentType, string fileName)> ExportUserDataAsync(string userExternalId, string userEmail, string format)
    {
        var user = await _userRepository.GetByExternalIdAsync(userExternalId);
        var exportObject = new
        {
            user?.ExternalId,
            user?.Email,
            user?.Name,
            Role = user?.Role.ToString(),
            user?.IsActive,
            ExportedAt = DateTime.UtcNow
        };

        var json = System.Text.Json.JsonSerializer.Serialize(exportObject, new System.Text.Json.JsonSerializerOptions { WriteIndented = true });

        if (string.Equals(format, "pdf", StringComparison.OrdinalIgnoreCase))
        {
            var pdfBytes = BuildMinimalPdf(json);
            return (pdfBytes, "application/pdf", "user-data.pdf");
        }

        return (Encoding.UTF8.GetBytes(json), "application/json", "user-data.json");
    }

    private static byte[] BuildMinimalPdf(string text)
    {
        // Minimal PDF generator without external dependencies; writes pre-formatted JSON into multiple lines.
        text = text.Replace("\r", "");
        var lines = text.Split('\n')
            .Select(l => l.Replace("\\", "\\\\").Replace("(", "[").Replace(")", "]"))
            .ToList();

        var contentBuilder = new StringBuilder();
        contentBuilder.AppendLine("BT");
        contentBuilder.AppendLine("/F1 10 Tf");
        contentBuilder.AppendLine("12 TL");
        contentBuilder.AppendLine("1 0 0 1 40 760 Tm");
        for (int i = 0; i < lines.Count; i++)
        {
            contentBuilder.Append($"({lines[i]}) Tj");
            if (i < lines.Count - 1)
            {
                contentBuilder.AppendLine();
                contentBuilder.Append("T*");
            }
            contentBuilder.AppendLine();
        }
        contentBuilder.Append("ET");

        var content = contentBuilder.ToString();
        var contentBytes = Encoding.ASCII.GetBytes(content);
        var sb = new StringBuilder();
        sb.AppendLine("%PDF-1.4");
        sb.AppendLine("1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj");
        sb.AppendLine("2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj");
        sb.AppendLine("3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj");
        sb.AppendLine($"4 0 obj << /Length {contentBytes.Length} >> stream");
        sb.Append(content);
        sb.AppendLine();
        sb.AppendLine("endstream endobj");
        sb.AppendLine("5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj");
        sb.AppendLine("xref");
        sb.AppendLine("0 6");
        sb.AppendLine("0000000000 65535 f ");
        var offsets = new List<int>();
        var running = sb.ToString();
        offsets.Add(running.IndexOf("1 0 obj", StringComparison.Ordinal));
        offsets.Add(running.IndexOf("2 0 obj", StringComparison.Ordinal));
        offsets.Add(running.IndexOf("3 0 obj", StringComparison.Ordinal));
        offsets.Add(running.IndexOf("4 0 obj", StringComparison.Ordinal));
        offsets.Add(running.IndexOf("5 0 obj", StringComparison.Ordinal));
        foreach (var offset in offsets)
        {
            sb.AppendLine(offset.ToString("D10") + " 00000 n ");
        }
        sb.AppendLine("trailer << /Size 6 /Root 1 0 R >>");
        sb.AppendLine("startxref");
        sb.AppendLine((sb.ToString().Length).ToString());
        sb.AppendLine("%%EOF");
        return Encoding.ASCII.GetBytes(sb.ToString());
    }

    private static DataRightsRequestDTO ToDto(DataRightsRequest request)
    {
        return new DataRightsRequestDTO
        {
            Id = request.Id,
            RequestType = request.RequestType,
            RequestedFields = request.RequestedFields,
            AdditionalDetails = request.AdditionalDetails,
            Status = request.Status,
            CreatedAt = request.CreatedAt,
            AcknowledgedAt = request.AcknowledgedAt
        };
    }
}
