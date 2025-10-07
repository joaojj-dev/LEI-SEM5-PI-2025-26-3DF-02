namespace Domain.Model.Dock;

public class DockName
{
    public string Name { get; private set; }

    public DockName(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new ArgumentException("DockName cannot be null or empty.", nameof(name));
        }

        Name = name;
    }
}