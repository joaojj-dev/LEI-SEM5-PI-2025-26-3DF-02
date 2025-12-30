namespace Domain.IRepository;

using Domain.Model;

public interface IDataRightsRequestRepository
{
    Task<DataRightsRequest> AddAsync(DataRightsRequest request);
    Task<IEnumerable<DataRightsRequest>> GetByUserAsync(string userExternalId);
}
