namespace Domain.IRepository;

using Domain.Model;

public interface IPrivacyPolicyRepository
{
    Task<PrivacyPolicy?> GetCurrentAsync();
    Task<PrivacyPolicy?> GetByIdAsync(long id);
    Task<IEnumerable<PrivacyPolicy>> GetHistoryAsync();
    Task AddAsync(PrivacyPolicy policy);
    Task ArchiveAllAsync();
    Task ArchiveAsync(long id);
    Task DeleteAsync(long id);
    Task SaveChangesAsync();
}
