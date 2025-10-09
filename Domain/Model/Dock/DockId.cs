namespace Domain.Model.Dock;

public class DockId
{
    public int Id { get; private set; }

    public DockId(int id)
    {
        if (id <= 0)
        {
            throw new ArgumentException("DockId must be a positive integer.", nameof(id));
        }

        Id = id;
    }
}