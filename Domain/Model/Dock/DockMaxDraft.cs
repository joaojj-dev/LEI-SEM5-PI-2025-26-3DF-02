namespace Domain.Model.Dock;

// Value object que representa o calado máximo permitido na doca (em metros)
public class DockMaxDraft
{
    // Valor numérico do calado máximo
    public double MaxDraft { get; private set; }

    // Garante que o calado máximo é maior que zero
    public DockMaxDraft(double maxDraft)
    {
        if (maxDraft <= 0)
        {
            throw new ArgumentException("DockMaxDraft must be greater than zero", nameof(maxDraft));
        }

        MaxDraft = maxDraft;
    }
}