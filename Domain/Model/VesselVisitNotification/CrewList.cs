namespace Domain.Model.VesselVisitNotification;

// Represents the crew list for a vessel visit
public class CrewList
{
    // Stores the list of crew members
    public IReadOnlyList<CrewMember> Members { get; private set; }

    // Constructor validates and initializes the crew list
    public CrewList(IEnumerable<CrewMember> members)
    {
        var memberList = members?.ToList() ?? new List<CrewMember>();

        // Crew list can be empty (optional information)
        // But if provided, must not contain duplicates based on citizen ID
        if (memberList.Any())
        {
            var citizenIds = memberList.Select(m => m.CitizenId.Value).ToList();
            if (citizenIds.Count != citizenIds.Distinct().Count())
                throw new ArgumentException("Duplicate crew members found (same citizen ID)");
        }

        Members = memberList.AsReadOnly();
    }

    // Returns the number of crew members
    public int Count => Members.Count;

    // Returns string representation of the crew list
    public override string ToString() => $"Crew: {Count} member(s)";
}


