namespace Application.DTO.Staff;

public class CreateStaffDTO
{
    public string MecanographicNumber { get; set; }
    public string ShortName { get; set; }
    public string Email { get; set; }
    public string Phone { get; set; }
    public List<string> Qualifications { get; set; }
    public long OrganizationId { get; set; }
}

