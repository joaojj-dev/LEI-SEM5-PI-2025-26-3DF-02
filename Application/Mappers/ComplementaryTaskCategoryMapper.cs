namespace Application.Mappers;

using Application.DTO.ComplementaryTaskCategory;
using Domain.Model.ComplementaryTaskCategory;

public static class ComplementaryTaskCategoryMapper
{
    public static ComplementaryTaskCategoryDto ToDto(ComplementaryTaskCategory category)
    {
        return new ComplementaryTaskCategoryDto(
            category.Id.Value,
            category.Code.Value,
            category.Name.Value,
            category.Description.Value,
            category.DefaultDuration?.Value
        );
    }

    public static List<ComplementaryTaskCategoryDto> ToDto(List<ComplementaryTaskCategory> categories)
    {
        return categories.Select(ToDto).ToList();
    }

    public static ComplementaryTaskCategory ToDomain(CreateComplementaryTaskCategoryDto dto)
    {
        return new ComplementaryTaskCategory(
            new ComplementaryTaskCategoryCode(dto.Code),
            new ComplementaryTaskCategoryName(dto.Name),
            new ComplementaryTaskCategoryDescription(dto.Description),
            dto.DefaultDuration.HasValue ? new ComplementaryTaskCategoryDuration(dto.DefaultDuration.Value) : null
        );
    }
}

