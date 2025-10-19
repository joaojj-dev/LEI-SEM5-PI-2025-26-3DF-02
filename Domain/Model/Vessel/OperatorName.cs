// Domain/Model/Vessel/OperatorName.cs
using System;

namespace Domain.Model.Vessel
{
    public sealed class OperatorName
    {
        public string Value { get; }

        private OperatorName(string value)
        {
            Value = value;
        }

        public static OperatorName Create(string operatorName)
        {
            if (string.IsNullOrWhiteSpace(operatorName))
                throw new ArgumentException("Operator não pode ser vazio.", nameof(operatorName));

            if (operatorName.Length > 200)
                throw new ArgumentException("Operator demasiado longo.", nameof(operatorName));

            return new OperatorName(operatorName.Trim());
        }

        public static bool TryCreate(string operatorName, out OperatorName? result)
        {
            result = null;
            if (string.IsNullOrWhiteSpace(operatorName) || operatorName.Length > 200)
                return false;
            result = new OperatorName(operatorName.Trim());
            return true;
        }

        public override string ToString() => Value;
        public override bool Equals(object? obj) => obj is OperatorName other && Value == other.Value;
        public override int GetHashCode() => Value.GetHashCode();
    }
}
