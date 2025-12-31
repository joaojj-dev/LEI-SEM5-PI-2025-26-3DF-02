namespace Domain.Model.ComplementaryTaskCategory;

public class ComplementaryTaskCategoryId
{
    public int Value { get; private set; }

    public ComplementaryTaskCategoryId(int value)
    {
        Value = value;
    }

    public static implicit operator int(ComplementaryTaskCategoryId id) => id.Value;
    public static implicit operator ComplementaryTaskCategoryId(int value) => new(value);
}
