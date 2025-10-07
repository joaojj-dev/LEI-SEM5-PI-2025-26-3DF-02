namespace Domain.Model.Dock;

public class DockLocation
{
    public string Location { get; private set; }

    public DockLocation(string location)
    {
        if (string.IsNullOrWhiteSpace(location))
        {
            throw new ArgumentException("DockLocation cannot be null or empty.", nameof(location));
        }

        Location = location;
    }
}