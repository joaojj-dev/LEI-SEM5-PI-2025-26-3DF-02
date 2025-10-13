namespace Domain.Model.Dock;

// Value object que representa o comprimento da doca (em metros)
public class DockLength
{
    // Valor numérico do comprimento
    public double Length { get; private set; }

    // Garante que o comprimento é um número positivo
    public DockLength(double length)
    {
        if (length <= 0)
        {
            throw new ArgumentException("DockLength deve ser um número positivo.", nameof(length));
        }

        Length = length;
    }
}