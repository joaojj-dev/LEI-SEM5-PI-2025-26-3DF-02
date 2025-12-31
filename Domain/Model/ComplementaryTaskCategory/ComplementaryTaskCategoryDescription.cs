namespace Domain.Model.ComplementaryTaskCategory;

public class ComplementaryTaskCategoryDescription
{
    public string Value { get; private set; }

    public ComplementaryTaskCategoryDescription(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Description is required", nameof(value));
        Value = value.Trim();
    }

    public static implicit operator string(ComplementaryTaskCategoryDescription description) => description.Value;
    public static implicit operator ComplementaryTaskCategoryDescription(string value) => new(value);
}

