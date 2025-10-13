namespace Domain.Model.Dock;

// Value object que representa a profundidade de água na doca (em metros)
public class DockDepth
{
    // Valor numérico da profundidade
    public double Depth { get; private set; }

    // Garante que a profundidade é um número positivo
    public DockDepth(double depth)
    {
        if (depth <= 0)
        {
            throw new ArgumentException("DockDepth deve ser um número positivo.", nameof(depth));
        }

        Depth = depth;
    }
}