namespace DataModel.Mapper;

using System.Text.Json;
using Domain.Model.Staff;

public static class OperationalWindowSerializer
{
    private class OperationalWindowDto
    {
        public List<TimeSlotDto> Monday { get; set; } = new();
        public List<TimeSlotDto> Tuesday { get; set; } = new();
        public List<TimeSlotDto> Wednesday { get; set; } = new();
        public List<TimeSlotDto> Thursday { get; set; } = new();
        public List<TimeSlotDto> Friday { get; set; } = new();
        public List<TimeSlotDto> Saturday { get; set; } = new();
        public List<TimeSlotDto> Sunday { get; set; } = new();
    }

    private class TimeSlotDto
    {
        public string StartTime { get; set; } = string.Empty;
        public string EndTime { get; set; } = string.Empty;
    }

    public static string Serialize(OperationalWindow operationalWindow)
    {
        var dto = new OperationalWindowDto
        {
            Monday = SerializeDailySchedule(operationalWindow.Monday),
            Tuesday = SerializeDailySchedule(operationalWindow.Tuesday),
            Wednesday = SerializeDailySchedule(operationalWindow.Wednesday),
            Thursday = SerializeDailySchedule(operationalWindow.Thursday),
            Friday = SerializeDailySchedule(operationalWindow.Friday),
            Saturday = SerializeDailySchedule(operationalWindow.Saturday),
            Sunday = SerializeDailySchedule(operationalWindow.Sunday)
        };

        return JsonSerializer.Serialize(dto);
    }

    public static OperationalWindow Deserialize(string json)
    {
        if (string.IsNullOrWhiteSpace(json))
            return CreateEmptyOperationalWindow();

        try
        {
            var dto = JsonSerializer.Deserialize<OperationalWindowDto>(json);
            if (dto == null)
                return CreateEmptyOperationalWindow();

            return new OperationalWindow(
                DeserializeDailySchedule(dto.Monday),
                DeserializeDailySchedule(dto.Tuesday),
                DeserializeDailySchedule(dto.Wednesday),
                DeserializeDailySchedule(dto.Thursday),
                DeserializeDailySchedule(dto.Friday),
                DeserializeDailySchedule(dto.Saturday),
                DeserializeDailySchedule(dto.Sunday)
            );
        }
        catch
        {
            return CreateEmptyOperationalWindow();
        }
    }

    private static List<TimeSlotDto> SerializeDailySchedule(DailySchedule schedule)
    {
        return schedule.TimeSlots.Select(ts => new TimeSlotDto
        {
            StartTime = ts.StartTime.ToString("HH:mm"),
            EndTime = ts.EndTime.ToString("HH:mm")
        }).ToList();
    }

    private static DailySchedule DeserializeDailySchedule(List<TimeSlotDto> timeSlots)
    {
        var slots = timeSlots.Select(ts => new TimeSlot(ts.StartTime, ts.EndTime)).ToList();
        return new DailySchedule(slots);
    }

    private static OperationalWindow CreateEmptyOperationalWindow()
    {
        var emptySchedule = new DailySchedule(new List<TimeSlot>());
        return new OperationalWindow(
            emptySchedule, emptySchedule, emptySchedule, emptySchedule,
            emptySchedule, emptySchedule, emptySchedule
        );
    }
}

