namespace Domain.Model.VesselVisitNotification;

// Represents the weight of a container in kilograms
public class ContainerWeight
{
    // Stores the weight value in kilograms
    public double ValueInKg { get; private set; }

    // Constructor validates and initializes the container weight
    public ContainerWeight(double valueInKg)
    {
        // Weight must be positive
        if (valueInKg <= 0)
            throw new ArgumentException("Container weight must be greater than zero", nameof(valueInKg));

        // Typical maximum container weight is around 30,000 kg (30 tons)
        if (valueInKg > 50000)
            throw new ArgumentException("Container weight exceeds maximum allowed weight (50,000 kg)", nameof(valueInKg));

        ValueInKg = valueInKg;
    }

    // Returns the weight as string with unit
    public override string ToString() => $"{ValueInKg} kg";

    // Compares two ContainerWeight instances for equality
    public override bool Equals(object? obj) =>
        obj is ContainerWeight other && Math.Abs(ValueInKg - other.ValueInKg) < 0.01;

    // Returns hash code based on value
    public override int GetHashCode() => ValueInKg.GetHashCode();
}

