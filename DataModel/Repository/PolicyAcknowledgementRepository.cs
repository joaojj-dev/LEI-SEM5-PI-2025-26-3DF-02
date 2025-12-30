using DataModel.Mapper;
using DataModel.Model;
using Domain.IRepository;
using Domain.Model;
using Microsoft.EntityFrameworkCore;

namespace DataModel.Repository;

public class PolicyAcknowledgementRepository : IPolicyAcknowledgementRepository
{
    private readonly AbsanteeContext _context;

    public PolicyAcknowledgementRepository(AbsanteeContext context)
    {
        _context = context;
    }

    public async Task<PolicyAcknowledgement?> GetAsync(long policyId, string userExternalId)
    {
        var ack = await _context.PolicyAcknowledgements
            .FirstOrDefaultAsync(a => a.PolicyId == policyId && a.UserExternalId == userExternalId);
        return ack?.ToDomain();
    }

    public async Task AddAsync(PolicyAcknowledgement acknowledgement)
    {
        await _context.PolicyAcknowledgements.AddAsync(acknowledgement.ToDataModel());
    }

    public async Task SaveChangesAsync()
    {
        await _context.SaveChangesAsync();
    }
}
