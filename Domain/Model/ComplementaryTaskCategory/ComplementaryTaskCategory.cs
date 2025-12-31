namespace Domain.Model.ComplementaryTaskCategory;

public class ComplementaryTaskCategory
{
    public ComplementaryTaskCategoryId Id { get; private set; }
    public ComplementaryTaskCategoryCode Code { get; private set; }
    public ComplementaryTaskCategoryName Name { get; private set; }
    public ComplementaryTaskCategoryDescription Description { get; private set; }
    public ComplementaryTaskCategoryDuration? DefaultDuration { get; private set; }

    // Parameterless constructor for Entity Framework
    public ComplementaryTaskCategory() { }

    public ComplementaryTaskCategory(
        ComplementaryTaskCategoryCode code,
        ComplementaryTaskCategoryName name,
        ComplementaryTaskCategoryDescription description,
        ComplementaryTaskCategoryDuration? defaultDuration)
    {
        Code = code ?? throw new ArgumentNullException(nameof(code));
        Name = name ?? throw new ArgumentNullException(nameof(name));
        Description = description ?? throw new ArgumentNullException(nameof(description));
        DefaultDuration = defaultDuration;
    }

    public void Update(
        ComplementaryTaskCategoryName name,
        ComplementaryTaskCategoryDescription description,
        ComplementaryTaskCategoryDuration? defaultDuration)
    {
        Name = name ?? throw new ArgumentNullException(nameof(name));
        Description = description ?? throw new ArgumentNullException(nameof(description));
        DefaultDuration = defaultDuration;
    }

    public void SetId(ComplementaryTaskCategoryId id)
    {
        Id = id ?? throw new ArgumentNullException(nameof(id));
    }
}

