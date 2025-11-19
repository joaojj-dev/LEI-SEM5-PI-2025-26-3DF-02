namespace DataModel.Repository;

using Microsoft.EntityFrameworkCore;
using DataModel.Model;
using Domain.Model;
using Domain.IRepository;

/// <summary>
/// Repository implementation for ActivationToken entity.
/// US 3.2.6: Secure user activation via link.
/// </summary>
public class ActivationTokenRepository : IActivationTokenRepository
{
    private readonly AbsanteeContext _context;

    public ActivationTokenRepository(AbsanteeContext context)
    {
        _context = context ?? throw new ArgumentNullException(nameof(context));
    }

    public async Task<ActivationToken?> GetByTokenAsync(string token)
    {
        try
        {
            var tokenDataModel = await _context.Set<ActivationTokenDataModel>()
                .FirstOrDefaultAsync(t => t.Token == token);

            return tokenDataModel?.ToDomain();
        }
        catch
        {
            throw;
        }
    }

    public async Task<IEnumerable<ActivationToken>> GetByUserIdAsync(long userId)
    {
        try
        {
            var tokens = await _context.Set<ActivationTokenDataModel>()
                .Where(t => t.UserId == userId)
                .OrderByDescending(t => t.CreatedAt)
                .ToListAsync();

            return tokens.Select(t => t.ToDomain());
        }
        catch
        {
            throw;
        }
    }

    public async Task<ActivationToken> AddAsync(ActivationToken token)
    {
        try
        {
            var tokenDataModel = new ActivationTokenDataModel(token);
            var entry = await _context.Set<ActivationTokenDataModel>().AddAsync(tokenDataModel);
            await _context.SaveChangesAsync();

            return entry.Entity.ToDomain();
        }
        catch
        {
            throw;
        }
    }

    public async Task<ActivationToken> UpdateAsync(ActivationToken token)
    {
        try
        {
            // Find existing tracked entity and detach it
            var existingEntry = _context.ChangeTracker.Entries<ActivationTokenDataModel>()
                .FirstOrDefault(e => e.Entity.Id == token.Id);

            if (existingEntry != null)
            {
                existingEntry.State = Microsoft.EntityFrameworkCore.EntityState.Detached;
            }

            var tokenDataModel = new ActivationTokenDataModel(token);
            _context.Set<ActivationTokenDataModel>().Update(tokenDataModel);
            await _context.SaveChangesAsync();

            return tokenDataModel.ToDomain();
        }
        catch
        {
            throw;
        }
    }

    public async Task<int> DeleteExpiredTokensAsync()
    {
        try
        {
            var expiredTokens = await _context.Set<ActivationTokenDataModel>()
                .Where(t => t.ExpiresAt < DateTime.UtcNow)
                .ToListAsync();

            _context.Set<ActivationTokenDataModel>().RemoveRange(expiredTokens);
            await _context.SaveChangesAsync();

            return expiredTokens.Count;
        }
        catch
        {
            throw;
        }
    }
}

