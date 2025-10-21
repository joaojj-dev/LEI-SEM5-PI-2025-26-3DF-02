namespace Application.DTO.Staff;

public class UpdateStaffDTO
{
    public string ShortName { get; set; }
    public string Email { get; set; }
    public string Phone { get; set; }
    public List<int> QualificationIds { get; set; }
    public OperationalWindowDTO OperationalWindow { get; set; }
}
