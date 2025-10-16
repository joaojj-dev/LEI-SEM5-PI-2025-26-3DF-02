namespace Domain.Model.VesselVisitNotification;

// Represents the position of a container on a vessel (bay, row, tier)
public class ContainerPosition
{
    // Bay number (longitudinal position on the vessel)
    public int Bay { get; private set; }

    // Row number (transverse position on the vessel)
    public int Row { get; private set; }

    // Tier number (vertical position on the vessel)
    public int Tier { get; private set; }

    // Constructor validates and initializes the container position
    public ContainerPosition(int bay, int row, int tier)
    {
        // Bay must be positive
        if (bay <= 0)
            throw new ArgumentException("Bay number must be positive", nameof(bay));

        // Row must be positive
        if (row <= 0)
            throw new ArgumentException("Row number must be positive", nameof(row));

        // Tier must be positive
        if (tier <= 0)
            throw new ArgumentException("Tier number must be positive", nameof(tier));

        Bay = bay;
        Row = row;
        Tier = tier;
    }

    // Returns the position in standard format (BBB-RR-TT)
    public override string ToString() => $"{Bay:D3}-{Row:D2}-{Tier:D2}";

    // Compares two ContainerPosition instances for equality
    public override bool Equals(object? obj) =>
        obj is ContainerPosition other && 
        Bay == other.Bay && 
        Row == other.Row && 
        Tier == other.Tier;

    // Returns hash code based on bay, row, and tier
    public override int GetHashCode() => HashCode.Combine(Bay, Row, Tier);
}

