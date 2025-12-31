namespace Application.DTO.ComplementaryTaskCategory;

public class ComplementaryTaskCategoryDto
{
    public int Id { get; set; }
    public string Code { get; set; }
    public string Name { get; set; }
    public string Description { get; set; }
    public int? DefaultDuration { get; set; }

    public ComplementaryTaskCategoryDto(int id, string code, string name, string description, int? defaultDuration)
    {
        Id = id;
        Code = code;
        Name = name;
        Description = description;
        DefaultDuration = defaultDuration;
    }
}
