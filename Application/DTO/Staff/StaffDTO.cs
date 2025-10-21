namespace Application.DTO.Staff;

public class StaffDTO
{
    public long Id { get; set; }
    public string MecanographicNumber { get; set; }
    public string ShortName { get; set; }
    public string Email { get; set; }
    public string Phone { get; set; }
    public List<string> QualificationNames { get; set; }
    public ScheduleDTO Schedule { get; set; }
    public string Status { get; set; }
    public long OrganizationId { get; set; }
}
