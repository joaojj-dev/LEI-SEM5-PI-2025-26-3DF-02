namespace Domain.IRepository;

using Domain.Model;

public interface IPolicyAcknowledgementRepository
{
    Task<PolicyAcknowledgement?> GetAsync(long policyId, string userExternalId);
    Task AddAsync(PolicyAcknowledgement acknowledgement);
    Task SaveChangesAsync();
}
