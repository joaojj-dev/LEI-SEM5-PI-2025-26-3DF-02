using Domain.Model.Representative;

namespace Domain.Model.VesselVisitNotification;

public class CrewMember
{
    // Stores the crew member's name
    public string Name { get; private set; }

    // Stores the crew member's citizen ID
    public CitizenId CitizenId { get; private set; }

    // Stores the crew member's nationality
    public Nationality Nationality { get; private set; }

    // Constructor validates and initializes a crew member
    public CrewMember(string name, CitizenId citizenId, Nationality nationality)
    {
        // Reject null or empty name
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Crew member name cannot be null or empty", nameof(name));

        // Reject null citizen ID
        if (citizenId == null)
            throw new ArgumentNullException(nameof(citizenId), "Citizen ID cannot be null");

        // Reject null nationality
        if (nationality == null)
            throw new ArgumentNullException(nameof(nationality), "Nationality cannot be null");

        Name = name.Trim();
        CitizenId = citizenId;
        Nationality = nationality;
    }

    // Returns a string representation of the crew member
    public override string ToString() => $"{Name} ({CitizenId.Value}, {Nationality.Value})";
}