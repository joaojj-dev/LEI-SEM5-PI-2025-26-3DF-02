namespace Domain.Model.Dock;

// Value object que representa o nome/número de uma doca
public class DockName
{
    // Valor interno do nome/número da doca
    public string Name { get; private set; }

    // Garante que o nome/número não é nulo nem vazio
    public DockName(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new ArgumentException("DockName não pode ser nulo ou vazio.", nameof(name));
        }

        Name = name;
    }
}