namespace Domain.Model.ComplementaryTaskCategory;

public class ComplementaryTaskCategoryDuration
{
    public int Value { get; private set; }

    public ComplementaryTaskCategoryDuration(int value)
    {
        if (value < 0)
            throw new ArgumentException("Duration cannot be negative", nameof(value));
        Value = value;
    }

    public static implicit operator int(ComplementaryTaskCategoryDuration duration) => duration.Value;
    public static implicit operator ComplementaryTaskCategoryDuration(int value) => new(value);
}

