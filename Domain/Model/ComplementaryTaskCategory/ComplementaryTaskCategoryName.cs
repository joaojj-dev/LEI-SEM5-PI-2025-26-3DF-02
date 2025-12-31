namespace Domain.Model.ComplementaryTaskCategory;

public class ComplementaryTaskCategoryName
{
    public string Value { get; private set; }

    public ComplementaryTaskCategoryName(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Name is required", nameof(value));
        Value = value.Trim();
    }

    public static implicit operator string(ComplementaryTaskCategoryName name) => name.Value;
    public static implicit operator ComplementaryTaskCategoryName(string value) => new(value);
}

