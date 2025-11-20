namespace Planning.WebApi.Models;

public class StaffDto
{
    public int Id { get; set; } = default!;
    public string MecanographicNumber { get; set; } = default!;
    public string ShortName { get; set; } = default!;
    public string Email { get; set; } = default!;
    public string Phone { get; set; } = default!;
    public List<string> QualificationNames { get; set; } = new();
    public ScheduleDto? Schedule { get; set; }
    public string Status { get; set; } = default!;
    public long OrganizationId { get; set; }
}

public class ScheduleDto
{
    public string? Monday { get; set; }
    public string? Tuesday { get; set; }
    public string? Wednesday { get; set; }
    public string? Thursday { get; set; }
    public string? Friday { get; set; }
    public string? Saturday { get; set; }
    public string? Sunday { get; set; }
}