namespace Domain.Model.PhysicalResource;

public class SetupTime
{
    public int Minutes { get; private set; }

    public SetupTime(int minutes)
    {
        if (minutes < 0)
            throw new ArgumentException("Setup time cannot be negative.", nameof(minutes));

        Minutes = minutes;
    }

    protected SetupTime() { }

    public override bool Equals(object? obj)
    {
        return obj is SetupTime other && Minutes == other.Minutes;
    }

    public override int GetHashCode() => Minutes.GetHashCode();

    public override string ToString() => $"{Minutes} minutes";
}

