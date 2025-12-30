using Application.DTO.Privacy;

namespace Application.Services.Privacy;

public interface IDataRightsService
{
    Task<DataRightsRequestDTO> CreateForUserAsync(string userExternalId, string userEmail, CreateDataRightsRequestDTO dto);
    Task<DataRightsRequestDTO> CreateForNonUserAsync(CreateDataRightsRequestDTO dto);
    Task<IEnumerable<DataRightsRequestDTO>> GetForUserAsync(string userExternalId);
    Task<(byte[] content, string contentType, string fileName)> ExportUserDataAsync(string userExternalId, string userEmail, string format);
}
