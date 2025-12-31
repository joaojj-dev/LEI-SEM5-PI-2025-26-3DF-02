using DataModel.Repository;
using Domain.IRepository;
using Microsoft.EntityFrameworkCore;
using Domain.Factory;
using DataModel.Mapper;

namespace UnitOfWork;

public class UnitOfWork : IUnitOfWork
{
    private readonly AbsanteeContext _context;

    public UnitOfWork(AbsanteeContext context)
    {
        _context = context;
        Generic = new GenericRepository(_context);
        ColaboratorRepository = new ColaboratorRepository(_context, new ColaboratorMapper(new ColaboratorFactory()));
        RepresentativeRepository = new RepresentativeRepository(_context);
    }

    public IGenericRepository Generic { get; }

    public IColaboratorRepository ColaboratorRepository { get; }

    public IRepresentativeRepository RepresentativeRepository { get; }

    public async Task<int> CompleteAsync()
    {
        return await _context.SaveChangesAsync();
    }

    public void Dispose()
    {
        _context.Dispose();
    }
}
