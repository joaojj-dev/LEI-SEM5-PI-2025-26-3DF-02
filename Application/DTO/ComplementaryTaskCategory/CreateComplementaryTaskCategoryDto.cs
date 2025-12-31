namespace Application.DTO.ComplementaryTaskCategory;

public class CreateComplementaryTaskCategoryDto
{
    public string Code { get; set; }
    public string Name { get; set; }
    public string Description { get; set; }
    public int? DefaultDuration { get; set; }

    public CreateComplementaryTaskCategoryDto(string code, string name, string description, int? defaultDuration)
    {
        Code = code;
        Name = name;
        Description = description;
        DefaultDuration = defaultDuration;
    }
}

