using Domain.IRepository;

namespace UnitOfWork;

public interface IUnitOfWork : IDisposable
{
    IGenericRepository Generic { get; }

    IColaboratorRepository ColaboratorRepository { get; }

    IRepresentativeRepository RepresentativeRepository { get; }

    Task<int> CompleteAsync();
}
