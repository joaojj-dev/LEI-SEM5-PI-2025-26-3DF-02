namespace Domain.Model.Dock;

// Value object representing the location of the dock within the port
public class DockLocation
{
    // Textual value of the location (e.g.: "North - Sector B")
    public string Location { get; private set; }

    // Ensures that the location is not null or empty
    public DockLocation(string location)
    {
        if (string.IsNullOrWhiteSpace(location))
        {
            throw new ArgumentException("DockLocation cannot be null or empty.", nameof(location));
        }

        Location = location;
    }
}