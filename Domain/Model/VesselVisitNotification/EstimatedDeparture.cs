namespace Domain.Model.VesselVisitNotification;

// Represents the estimated time of departure for a vessel
public class EstimatedDeparture
{
    // Stores the departure date and time in UTC
    public DateTime Value { get; private set; }

    // Protected parameterless constructor for ORM/EF Core
    protected EstimatedDeparture() { }

    // Constructor validates and initializes the estimated departure time
    // allowPastDates: set to true when loading historical data from database
    public EstimatedDeparture(DateTime value, bool allowPastDates = false)
    {
        // Departure time must be in the future (unless loading historical data)
        if (!allowPastDates && value <= DateTime.UtcNow)
            throw new ArgumentException("Estimated departure must be in the future", nameof(value));

        // Convert to UTC if not already
        Value = value.Kind == DateTimeKind.Utc ? value : value.ToUniversalTime();
    }

    // Returns the departure time as string
    public override string ToString() => Value.ToString("yyyy-MM-dd HH:mm:ss UTC");

    // Compares two EstimatedDeparture instances for equality
    public override bool Equals(object? obj) =>
        obj is EstimatedDeparture other && Value == other.Value;

    // Returns hash code based on value
    public override int GetHashCode() => Value.GetHashCode();
}

