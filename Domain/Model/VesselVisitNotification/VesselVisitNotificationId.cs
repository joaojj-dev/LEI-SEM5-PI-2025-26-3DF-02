namespace Domain.Model.VesselVisitNotification;

// Represents the unique identifier for a vessel visit notification
public class VesselVisitNotificationId
{
    // Stores the ID value
    public int Value { get; private set; }

    // Constructor for auto-generated ID (database will set)
    public VesselVisitNotificationId()
    {
        Value = 0; // Will be set by database auto-increment
    }

    // Constructor for existing ID
    public VesselVisitNotificationId(int value)
    {
        // ID must be positive for existing notifications
        if (value < 0)
            throw new ArgumentException("Notification ID must be non-negative", nameof(value));

        Value = value;
    }
    
    public void SetGeneratedId(int generatedId)
    {
        if (Value != 0)
            throw new InvalidOperationException("ID has already been set.");

        if (generatedId <= 0)
            throw new ArgumentException("Generated ID must be positive.", nameof(generatedId));

        Value = generatedId;
    }

    // Returns the ID as string
    public override string ToString() => Value.ToString();

    // Compares two VesselVisitNotificationId instances for equality
    public override bool Equals(object? obj) =>
        obj is VesselVisitNotificationId other && Value == other.Value;

    // Returns hash code based on value
    public override int GetHashCode() => Value.GetHashCode();
}