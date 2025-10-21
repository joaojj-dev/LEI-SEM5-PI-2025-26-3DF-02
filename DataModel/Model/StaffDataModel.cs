namespace DataModel.Model;

public class StaffDataModel
{
    public long Id { get; set; }
    public string MecanographicNumber { get; set; }
    public string ShortName { get; set; }
    public string Email { get; set; }
    public string Phone { get; set; }
    public string Qualifications { get; set; } // Stored as comma-separated values (IDs)
    public string OperationalWindow { get; set; } // Stored as JSON string
    public int Status { get; set; }
    public long OrganizationId { get; set; }
}
