using Application.DTO.ComplementaryTaskCategory;
using Application.Mappers;
using Domain.IRepository;
using Domain.Model.ComplementaryTaskCategory;
using UnitOfWork;

namespace Application.Services.ComplementaryTaskCategory;

public class ComplementaryTaskCategoryService : IComplementaryTaskCategoryService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IComplementaryTaskCategoryRepository _repository;

    public ComplementaryTaskCategoryService(IUnitOfWork unitOfWork, IComplementaryTaskCategoryRepository repository)
    {
        _unitOfWork = unitOfWork;
        _repository = repository;
    }

    public async Task<IEnumerable<ComplementaryTaskCategoryDto>> GetAllAsync()
    {
        var categories = await _repository.GetAllAsync();
        return ComplementaryTaskCategoryMapper.ToDto(categories);
    }

    public async Task<ComplementaryTaskCategoryDto?> GetByIdAsync(int id)
    {
        var category = await _repository.GetByIdAsync(new ComplementaryTaskCategoryId(id));
        return category != null ? ComplementaryTaskCategoryMapper.ToDto(category) : null;
    }

    public async Task<ComplementaryTaskCategoryDto> CreateAsync(CreateComplementaryTaskCategoryDto dto)
    {
        if (await _repository.ExistsByCodeAsync(dto.Code))
        {
            throw new ArgumentException($"Category with code {dto.Code} already exists.");
        }

        var category = ComplementaryTaskCategoryMapper.ToDomain(dto);
        var createdCategory = await _repository.AddAsync(category);
        // UnitOfWork.CompleteAsync() might be needed if repository doesn't save changes, but my repository implementation does save changes for now.
        // However, usually service should control transaction via UnitOfWork.
        // But I implemented SaveChangesAsync in Repository for now to be safe/simple as per other repos.
        
        return ComplementaryTaskCategoryMapper.ToDto(createdCategory);
    }

    public async Task<ComplementaryTaskCategoryDto?> UpdateAsync(int id, CreateComplementaryTaskCategoryDto dto)
    {
        var category = await _repository.GetByIdAsync(new ComplementaryTaskCategoryId(id));
        if (category == null) return null;

        category.Update(
            new ComplementaryTaskCategoryName(dto.Name),
            new ComplementaryTaskCategoryDescription(dto.Description),
            dto.DefaultDuration.HasValue ? new ComplementaryTaskCategoryDuration(dto.DefaultDuration.Value) : null
        );

        // Code is usually immutable or needs check if changed. Assuming code is immutable for now or handled separately.
        // If code update is allowed, we need to check uniqueness.
        
        await _repository.UpdateAsync(category);
        return ComplementaryTaskCategoryMapper.ToDto(category);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        return await _repository.DeleteAsync(new ComplementaryTaskCategoryId(id));
    }
}

