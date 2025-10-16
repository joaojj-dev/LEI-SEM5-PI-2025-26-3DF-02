namespace Domain.Model.StorageArea;

public class ComplementaryInfo
{
    public string Value { get; }
    public ComplementaryInfo(string value)
    {
        Value = value ?? "";
    }
}