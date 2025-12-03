using System.Collections.Concurrent;

namespace OEM.Backend.Services;

public interface IEntityWithId
{
    Guid Id { get; set; }
}

public interface IEntityStore<T> where T : class, IEntityWithId
{
    IEnumerable<T> GetAll();
    T? Get(Guid id);
    T Add(T entity);
    bool Update(Guid id, T entity);
    bool Delete(Guid id);
}

public class InMemoryEntityStore<T> : IEntityStore<T> where T : class, IEntityWithId
{
    private readonly ConcurrentDictionary<Guid, T> _store = new();

    public IEnumerable<T> GetAll() => _store.Values.OrderBy(e => e.Id);

    public T? Get(Guid id) => _store.TryGetValue(id, out var entity) ? entity : null;

    public T Add(T entity)
    {
        entity.Id = entity.Id == Guid.Empty ? Guid.NewGuid() : entity.Id;
        _store[entity.Id] = entity;
        return entity;
    }

    public bool Update(Guid id, T entity)
    {
        entity.Id = id;
        _store[id] = entity;
        return true;
    }

    public bool Delete(Guid id) => _store.TryRemove(id, out _);
}
