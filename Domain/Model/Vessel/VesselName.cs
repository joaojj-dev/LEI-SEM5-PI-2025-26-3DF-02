// Domain/Model/Vessel/VesselName.cs
using System;

namespace Domain.Model.Vessel
{
    public sealed class VesselName
    {
        public string Value { get; }

        private VesselName(string value)
        {
            Value = value;
        }

        public static VesselName Create(string name)
        {
            if (string.IsNullOrWhiteSpace(name))
                throw new ArgumentException("Name não pode ser vazio.", nameof(name));

            if (name.Length > 200)
                throw new ArgumentException("Name demasiado longo.", nameof(name));

            return new VesselName(name.Trim());
        }

        public static bool TryCreate(string name, out VesselName? result)
        {
            result = null;
            if (string.IsNullOrWhiteSpace(name) || name.Length > 200)
                return false;
            result = new VesselName(name.Trim());
            return true;
        }

        public override string ToString() => Value;
        public override bool Equals(object? obj) => obj is VesselName other && Value == other.Value;
        public override int GetHashCode() => Value.GetHashCode();
    }
}
