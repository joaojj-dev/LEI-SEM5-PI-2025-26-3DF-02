namespace Application.DTO.Staff;

public class TimeSlotDTO
{
    public string StartTime { get; set; }
    public string EndTime { get; set; }
}

public class DailyScheduleDTO
{
    public List<TimeSlotDTO> TimeSlots { get; set; } = new();
}

public class OperationalWindowDTO
{
    public DailyScheduleDTO Monday { get; set; } = new();
    public DailyScheduleDTO Tuesday { get; set; } = new();
    public DailyScheduleDTO Wednesday { get; set; } = new();
    public DailyScheduleDTO Thursday { get; set; } = new();
    public DailyScheduleDTO Friday { get; set; } = new();
    public DailyScheduleDTO Saturday { get; set; } = new();
    public DailyScheduleDTO Sunday { get; set; } = new();
}

// DTO for displaying schedule in a more readable format
public class ScheduleDTO
{
    public object Monday { get; set; } = "day off";
    public object Tuesday { get; set; } = "day off";
    public object Wednesday { get; set; } = "day off";
    public object Thursday { get; set; } = "day off";
    public object Friday { get; set; } = "day off";
    public object Saturday { get; set; } = "day off";
    public object Sunday { get; set; } = "day off";
}
