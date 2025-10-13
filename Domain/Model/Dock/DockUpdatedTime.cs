namespace Domain.Model.Dock;

// Value object que representa a data/hora da última atualização da doca
public class DockUpdatedTime
{
    // Momento em que a doca foi atualizada pela última vez
    public DateTime UpdatedTime { get; private set; }

    // Construtor que define explicitamente o instante de atualização
    public DockUpdatedTime(DateTime updatedTime)
    {
        UpdatedTime = updatedTime;
    }
}