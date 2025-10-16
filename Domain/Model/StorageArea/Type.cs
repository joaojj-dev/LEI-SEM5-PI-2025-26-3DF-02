using System;

namespace Domain.Model.StorageArea
{
    public class StorageAreaType
    {
        public string Value { get; }

        public StorageAreaType(string value)
        {
            if (value != "Yard" && value != "Warehouse")
                throw new ArgumentException("Type must be 'Yard' or 'Warehouse'.");
            Value = value;
        }
    }
}