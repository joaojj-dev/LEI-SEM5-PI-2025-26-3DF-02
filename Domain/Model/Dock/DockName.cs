namespace Domain.Model.Dock;

// Value object representing the name/number of a dock
public class DockName
{
    // Internal value of the dock's name/number
    public string Name { get; private set; }

    // Ensures that the name/number is not null or empty
    public DockName(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new ArgumentException("DockName cannot be null or empty.", nameof(name));
        }

        Name = name;
    }
}