namespace Domain.Model.Dock;

// Value object que representa o identificador único da doca
public class DockId
{
    // Valor numérico do identificador
    public int Value { get; private set; }

    // Construtor para criação de nova doca (ID atribuído pela base de dados)
    public DockId()
    {
        // Será definido pela base de dados (ex.: auto-incremento)
        Value = 0;
    }

    // Construtor que recebe um ID específico
    public DockId(int id)
    {
        if (id <= 0)
            throw new ArgumentException("DockId tem de ser um inteiro positivo.", nameof(id));
        Value = id;
    }

    public override string ToString() => Value.ToString();

    public override bool Equals(object? obj)
    {
        return obj is DockId other && Value == other.Value;
    }

    public override int GetHashCode() => Value.GetHashCode();

    // Conversões de conveniência entre DockId e int
    public static implicit operator int(DockId dockId) => dockId.Value;
    public static explicit operator DockId(int value) => new DockId(value);
}