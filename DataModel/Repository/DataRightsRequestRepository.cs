using DataModel.Mapper;
using Domain.IRepository;
using Domain.Model;
using Microsoft.EntityFrameworkCore;

namespace DataModel.Repository;

public class DataRightsRequestRepository : IDataRightsRequestRepository
{
    private readonly AbsanteeContext _context;

    public DataRightsRequestRepository(AbsanteeContext context)
    {
        _context = context;
    }

    public async Task<DataRightsRequest> AddAsync(DataRightsRequest request)
    {
        var entry = await _context.DataRightsRequests.AddAsync(request.ToDataModel());
        await _context.SaveChangesAsync();
        var saved = entry.Entity.ToDomain();
        return saved;
    }

    public async Task<IEnumerable<DataRightsRequest>> GetByUserAsync(string userExternalId)
    {
        var list = await _context.DataRightsRequests
            .Where(r => r.UserExternalId == userExternalId)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();
        return list.Select(r => r.ToDomain());
    }

}
