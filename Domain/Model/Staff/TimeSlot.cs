namespace Domain.Model.Staff;

public class TimeSlot
{
    public TimeOnly StartTime { get; private set; }
    public TimeOnly EndTime { get; private set; }

    public TimeSlot(TimeOnly startTime, TimeOnly endTime)
    {
        if (endTime <= startTime)
            throw new ArgumentException("End time must be after start time.");
        
        StartTime = startTime;
        EndTime = endTime;
    }

    public TimeSlot(string startTime, string endTime)
    {
        if (!TimeOnly.TryParse(startTime, out var start))
            throw new ArgumentException($"Invalid start time format: {startTime}");
        
        if (!TimeOnly.TryParse(endTime, out var end))
            throw new ArgumentException($"Invalid end time format: {endTime}");
        
        if (end <= start)
            throw new ArgumentException("End time must be after start time.");
        
        StartTime = start;
        EndTime = end;
    }

    protected TimeSlot() { }

    public override string ToString() => $"{StartTime:HH:mm}-{EndTime:HH:mm}";

    public override bool Equals(object? obj)
    {
        return obj is TimeSlot other && 
               StartTime == other.StartTime && 
               EndTime == other.EndTime;
    }

    public override int GetHashCode() => HashCode.Combine(StartTime, EndTime);
}

