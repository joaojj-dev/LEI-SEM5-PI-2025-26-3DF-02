namespace Domain.Model.Staff;

public class DailySchedule
{
    public List<TimeSlot> TimeSlots { get; private set; }

    public DailySchedule(List<TimeSlot> timeSlots)
    {
        TimeSlots = timeSlots ?? new List<TimeSlot>();
    }

    protected DailySchedule() 
    { 
        TimeSlots = new List<TimeSlot>();
    }

    public bool IsAvailable() => TimeSlots.Any();

    public override string ToString()
    {
        if (!TimeSlots.Any())
            return "n/d";
        
        return string.Join("; ", TimeSlots.Select(ts => ts.ToString()));
    }

    public override bool Equals(object? obj)
    {
        return obj is DailySchedule other && 
               TimeSlots.SequenceEqual(other.TimeSlots);
    }

    public override int GetHashCode() => TimeSlots.GetHashCode();
}

