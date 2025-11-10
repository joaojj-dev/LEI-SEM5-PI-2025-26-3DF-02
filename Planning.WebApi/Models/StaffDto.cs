namespace Planning.WebApi.Models;

public class StaffDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public List<string>? Qualifications { get; set; }
    public string? Department { get; set; }
    public bool IsAvailable { get; set; } = true;
}

