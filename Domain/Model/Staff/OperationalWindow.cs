namespace Domain.Model.Staff;

public class OperationalWindow
{
    public DailySchedule Monday { get; private set; }
    public DailySchedule Tuesday { get; private set; }
    public DailySchedule Wednesday { get; private set; }
    public DailySchedule Thursday { get; private set; }
    public DailySchedule Friday { get; private set; }
    public DailySchedule Saturday { get; private set; }
    public DailySchedule Sunday { get; private set; }

    public OperationalWindow(
        DailySchedule monday,
        DailySchedule tuesday,
        DailySchedule wednesday,
        DailySchedule thursday,
        DailySchedule friday,
        DailySchedule saturday,
        DailySchedule sunday)
    {
        Monday = monday ?? new DailySchedule(new List<TimeSlot>());
        Tuesday = tuesday ?? new DailySchedule(new List<TimeSlot>());
        Wednesday = wednesday ?? new DailySchedule(new List<TimeSlot>());
        Thursday = thursday ?? new DailySchedule(new List<TimeSlot>());
        Friday = friday ?? new DailySchedule(new List<TimeSlot>());
        Saturday = saturday ?? new DailySchedule(new List<TimeSlot>());
        Sunday = sunday ?? new DailySchedule(new List<TimeSlot>());
    }

    protected OperationalWindow() 
    {
        Monday = new DailySchedule(new List<TimeSlot>());
        Tuesday = new DailySchedule(new List<TimeSlot>());
        Wednesday = new DailySchedule(new List<TimeSlot>());
        Thursday = new DailySchedule(new List<TimeSlot>());
        Friday = new DailySchedule(new List<TimeSlot>());
        Saturday = new DailySchedule(new List<TimeSlot>());
        Sunday = new DailySchedule(new List<TimeSlot>());
    }

    public DailySchedule GetScheduleForDay(DayOfWeek day)
    {
        return day switch
        {
            DayOfWeek.Monday => Monday,
            DayOfWeek.Tuesday => Tuesday,
            DayOfWeek.Wednesday => Wednesday,
            DayOfWeek.Thursday => Thursday,
            DayOfWeek.Friday => Friday,
            DayOfWeek.Saturday => Saturday,
            DayOfWeek.Sunday => Sunday,
            _ => throw new ArgumentException("Invalid day of week")
        };
    }

    public override string ToString()
    {
        return $"Monday: {Monday}\n" +
               $"Tuesday: {Tuesday}\n" +
               $"Wednesday: {Wednesday}\n" +
               $"Thursday: {Thursday}\n" +
               $"Friday: {Friday}\n" +
               $"Saturday: {Saturday}\n" +
               $"Sunday: {Sunday}";
    }
}

