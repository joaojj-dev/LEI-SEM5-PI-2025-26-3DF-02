using DataModel.Model;
using DataModel.Mapper;
using Domain.IRepository;
using Domain.Model;
using Microsoft.EntityFrameworkCore;

namespace DataModel.Repository;

public class PrivacyPolicyRepository : IPrivacyPolicyRepository
{
    private readonly AbsanteeContext _context;

    public PrivacyPolicyRepository(AbsanteeContext context)
    {
        _context = context;
    }

    public async Task<PrivacyPolicy?> GetCurrentAsync()
    {
        var current = await _context.PrivacyPolicies
            .OrderByDescending(p => p.PublishedAt)
            .FirstOrDefaultAsync(p => p.IsCurrent);
        return current?.ToDomain();
    }

    public async Task<PrivacyPolicy?> GetByIdAsync(long id)
    {
        var policy = await _context.PrivacyPolicies.FirstOrDefaultAsync(p => p.Id == id);
        return policy?.ToDomain();
    }

    public async Task<IEnumerable<PrivacyPolicy>> GetHistoryAsync(bool includeArchived = false)
    {
        var list = await _context.PrivacyPolicies
            .Where(p => includeArchived || !p.IsArchived)
            .OrderByDescending(p => p.PublishedAt)
            .ToListAsync();
        return list.Select(p => p.ToDomain());
    }

    public async Task AddAsync(PrivacyPolicy policy)
    {
        var data = policy.ToDataModel();
        await _context.PrivacyPolicies.AddAsync(data);
    }

    public async Task ArchiveAllAsync()
    {
        var currentOnes = await _context.PrivacyPolicies.Where(p => p.IsCurrent).ToListAsync();
        foreach (var p in currentOnes)
        {
            p.IsCurrent = false;
        }
    }

    public async Task ArchiveAsync(long id)
    {
        var policy = await _context.PrivacyPolicies.FirstOrDefaultAsync(p => p.Id == id);
        if (policy != null)
        {
            policy.IsCurrent = false;
            policy.IsArchived = true;
        }
    }

    public async Task DeleteAsync(long id)
    {
        var policy = await _context.PrivacyPolicies.FirstOrDefaultAsync(p => p.Id == id);
        if (policy != null)
        {
            _context.PrivacyPolicies.Remove(policy);
        }
    }

    public async Task SaveChangesAsync()
    {
        await _context.SaveChangesAsync();
    }
}
