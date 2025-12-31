namespace Domain.Model.ComplementaryTaskCategory;

public class ComplementaryTaskCategoryCode
{
    public string Value { get; private set; }

    public ComplementaryTaskCategoryCode(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Code is required", nameof(value));
        Value = value.Trim();
    }

    public static implicit operator string(ComplementaryTaskCategoryCode code) => code.Value;
    public static implicit operator ComplementaryTaskCategoryCode(string value) => new(value);
}

