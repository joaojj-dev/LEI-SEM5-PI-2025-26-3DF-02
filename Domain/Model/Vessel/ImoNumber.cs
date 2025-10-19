// Domain/Model/Vessel/ImoNumber.cs
using System;

namespace Domain.Model.Vessel
{
    public sealed class ImoNumber
    {
        public string Value { get; }

        private ImoNumber(string value)
        {
            Value = value;
        }

        public static ImoNumber Create(string imo)
        {
            if (string.IsNullOrWhiteSpace(imo))
                throw new ArgumentException("IMO não pode ser vazio.", nameof(imo));

            if (!ImoValidator.IsValid(imo))
                throw new ArgumentException("IMO inválido.", nameof(imo));

            return new ImoNumber(imo);
        }

        public static bool TryCreate(string imo, out ImoNumber? result)
        {
            result = null;
            if (string.IsNullOrWhiteSpace(imo) || !ImoValidator.IsValid(imo))
                return false;
            result = new ImoNumber(imo);
            return true;
        }

        public override string ToString() => Value;
        public override bool Equals(object? obj) => obj is ImoNumber other && Value == other.Value;
        public override int GetHashCode() => Value.GetHashCode();
    }
}
