using Application.DTO.ComplementaryTaskCategory;

namespace Application.Services.ComplementaryTaskCategory;

public interface IComplementaryTaskCategoryService
{
    Task<IEnumerable<ComplementaryTaskCategoryDto>> GetAllAsync();
    Task<ComplementaryTaskCategoryDto?> GetByIdAsync(int id);
    Task<ComplementaryTaskCategoryDto> CreateAsync(CreateComplementaryTaskCategoryDto dto);
    Task<ComplementaryTaskCategoryDto?> UpdateAsync(int id, CreateComplementaryTaskCategoryDto dto);
    Task<bool> DeleteAsync(int id);
}

