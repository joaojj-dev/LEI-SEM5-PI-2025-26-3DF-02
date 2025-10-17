namespace Domain.Model.VesselVisitNotification;

// Represents the estimated time of arrival for a vessel
public class EstimatedArrival
{
    // Stores the arrival date and time in UTC
    public DateTime Value { get; private set; }

    // Constructor validates and initializes the estimated arrival time
    public EstimatedArrival(DateTime value)
    {
        // Arrival time must be in the future
        if (value <= DateTime.UtcNow)
            throw new ArgumentException("Estimated arrival must be in the future", nameof(value));

        // Convert to UTC if not already
        Value = value.Kind == DateTimeKind.Utc ? value : value.ToUniversalTime();
    }

    // Returns the arrival time as string
    public override string ToString() => Value.ToString("yyyy-MM-dd HH:mm:ss UTC");

    // Compares two EstimatedArrival instances for equality
    public override bool Equals(object? obj) =>
        obj is EstimatedArrival other && Value == other.Value;

    // Returns hash code based on value
    public override int GetHashCode() => Value.GetHashCode();
}