using System;
using System.Text.Json.Serialization;

namespace Domain.Model.ComplementaryTask;

public class ComplementaryTaskId
{
    public Guid Value { get; private set; }

    [JsonConstructor]
    public ComplementaryTaskId(Guid value)
    {
        Value = value;
    }

    public ComplementaryTaskId(string value)
    {
        if (!Guid.TryParse(value, out Guid guid))
        {
            throw new ArgumentException("Invalid Guid format.");
        }
        Value = guid;
    }

    public override string ToString()
    {
        return Value.ToString();
    }
}

