namespace Domain.Model.Dock;

// Value object que representa a localização da doca dentro do porto
public class DockLocation
{
    // Valor textual da localização (ex.: "Norte - Setor B")
    public string Location { get; private set; }

    // Garante que a localização não é nula nem vazia
    public DockLocation(string location)
    {
        if (string.IsNullOrWhiteSpace(location))
        {
            throw new ArgumentException("DockLocation cannot be null or empty.", nameof(location));
        }

        Location = location;
    }
}