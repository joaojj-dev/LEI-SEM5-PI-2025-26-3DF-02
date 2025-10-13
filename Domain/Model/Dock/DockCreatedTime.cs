namespace Domain.Model.Dock;

// Value object que representa a data/hora de criação da doca
public class DockCreatedTime
{
    // Momento em que a doca foi criada (UTC para evitar problemas de fuso horário)
    public DateTime CreatedTime { get; private set; }
    
    // Construtor sem parâmetros define automaticamente para o momento atual (UTC)
    public DockCreatedTime()
    {
        CreatedTime = DateTime.UtcNow; // Usa UTC para consistência
    }

    // Construtor que recebe um instante específico e valida
    public DockCreatedTime(DateTime createdTime)
    {
        // Validação: não pode estar no futuro
        if (createdTime > DateTime.UtcNow)
        {
            throw new ArgumentException("Data de criação da doca não pode ser no futuro.", nameof(createdTime));
        }

        // Validação: não pode ser anterior a 1900
        if (createdTime < new DateTime(1900, 1, 1))
        {
            throw new ArgumentException("Data de criação da doca não pode ser anterior a 1900.", nameof(createdTime));
        }

        CreatedTime = createdTime; // Atribuição do valor validado
    }
}