using Domain.Model.ComplementaryTaskCategory;

namespace Domain.IRepository;

public interface IComplementaryTaskCategoryRepository
{
    Task<List<ComplementaryTaskCategory>> GetAllAsync();
    Task<ComplementaryTaskCategory?> GetByIdAsync(ComplementaryTaskCategoryId id);
    Task<ComplementaryTaskCategory?> GetByCodeAsync(ComplementaryTaskCategoryCode code);
    Task<ComplementaryTaskCategory> AddAsync(ComplementaryTaskCategory category);
    Task<ComplementaryTaskCategory?> UpdateAsync(ComplementaryTaskCategory category);
    Task<bool> DeleteAsync(ComplementaryTaskCategoryId id);
    Task<bool> ExistsByCodeAsync(string code);
}

