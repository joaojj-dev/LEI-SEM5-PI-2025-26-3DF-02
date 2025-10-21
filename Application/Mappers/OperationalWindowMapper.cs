using Application.DTO.Staff;
using Domain.Model.Staff;

namespace Application.Mappers;

public static class OperationalWindowMapper
{
    public static OperationalWindowDTO ToDTO(OperationalWindow operationalWindow)
    {
        return new OperationalWindowDTO
        {
            Monday = ToDailyScheduleDTO(operationalWindow.Monday),
            Tuesday = ToDailyScheduleDTO(operationalWindow.Tuesday),
            Wednesday = ToDailyScheduleDTO(operationalWindow.Wednesday),
            Thursday = ToDailyScheduleDTO(operationalWindow.Thursday),
            Friday = ToDailyScheduleDTO(operationalWindow.Friday),
            Saturday = ToDailyScheduleDTO(operationalWindow.Saturday),
            Sunday = ToDailyScheduleDTO(operationalWindow.Sunday)
        };
    }

    public static ScheduleDTO ToScheduleDTO(OperationalWindow operationalWindow)
    {
        return new ScheduleDTO
        {
            Monday = FormatDaySchedule(operationalWindow.Monday),
            Tuesday = FormatDaySchedule(operationalWindow.Tuesday),
            Wednesday = FormatDaySchedule(operationalWindow.Wednesday),
            Thursday = FormatDaySchedule(operationalWindow.Thursday),
            Friday = FormatDaySchedule(operationalWindow.Friday),
            Saturday = FormatDaySchedule(operationalWindow.Saturday),
            Sunday = FormatDaySchedule(operationalWindow.Sunday)
        };
    }

    public static OperationalWindow ToDomain(OperationalWindowDTO dto)
    {
        return new OperationalWindow(
            ToDailySchedule(dto.Monday),
            ToDailySchedule(dto.Tuesday),
            ToDailySchedule(dto.Wednesday),
            ToDailySchedule(dto.Thursday),
            ToDailySchedule(dto.Friday),
            ToDailySchedule(dto.Saturday),
            ToDailySchedule(dto.Sunday)
        );
    }

    private static DailyScheduleDTO ToDailyScheduleDTO(DailySchedule schedule)
    {
        return new DailyScheduleDTO
        {
            TimeSlots = schedule.TimeSlots.Select(ts => new TimeSlotDTO
            {
                StartTime = ts.StartTime.ToString("HH:mm"),
                EndTime = ts.EndTime.ToString("HH:mm")
            }).ToList()
        };
    }

    private static DailySchedule ToDailySchedule(DailyScheduleDTO dto)
    {
        var timeSlots = dto?.TimeSlots?.Select(ts => new TimeSlot(ts.StartTime, ts.EndTime)).ToList()
                        ?? new List<TimeSlot>();
        return new DailySchedule(timeSlots);
    }

    private static object FormatDaySchedule(DailySchedule schedule)
    {
        if (schedule.TimeSlots == null || !schedule.TimeSlots.Any())
        {
            return "day off";
        }

        if (schedule.TimeSlots.Count == 1)
        {
            var slot = schedule.TimeSlots[0];
            return $"{slot.StartTime:HH:mm}h to {slot.EndTime:HH:mm}h";
        }

        // Multiple time slots - return as array of strings
        return schedule.TimeSlots.Select(slot => 
            $"{slot.StartTime:HH:mm}h to {slot.EndTime:HH:mm}h"
        ).ToList();
    }
}
