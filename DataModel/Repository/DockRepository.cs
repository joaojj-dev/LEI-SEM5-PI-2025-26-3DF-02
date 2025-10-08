using DataModel.Model;
using DataModel.Mapper;
using Domain.Model.Dock;
using Domain.IRepository;
using Microsoft.EntityFrameworkCore;

namespace DataModel.Repository;

/// <summary>
/// Implementação do repositório de Docks para acesso à base de dados
/// Converte entre modelos de dados (EF Core) e entidades de domínio
/// </summary>
public class DockRepository : GenericRepository<Domain.Model.Dock.Dock>, IDockRepository
{
    private readonly new AbsanteeContext _context;
    private readonly IVesselTypeRepository _vesselTypeRepository;

    /// <summary>
    /// Construtor que recebe o contexto EF Core e repositório de VesselTypes
    /// </summary>
    public DockRepository(AbsanteeContext context, IVesselTypeRepository vesselTypeRepository) : base(context)
    {
        _context = context;
        _vesselTypeRepository = vesselTypeRepository;
    }

    /// <summary>
    /// Obtém um dock pelo ID
    /// </summary>
    public async Task<Domain.Model.Dock.Dock?> GetById(DockId id)
    {
        var dockDataModel = await _context.Docks
            .FirstOrDefaultAsync(d => d.Id == id.Id);

        return dockDataModel != null ? await DockMapper.ToDomainAsync(dockDataModel, _vesselTypeRepository) : null;
    }

    /// <summary>
    /// Obtém todos os docks
    /// </summary>
    public async Task<IEnumerable<Domain.Model.Dock.Dock>> GetAll()
    {
        var dockDataModels = await _context.Docks.ToListAsync();
        var docks = new List<Domain.Model.Dock.Dock>();

        foreach (var dataModel in dockDataModels)
        {
            var dock = await DockMapper.ToDomainAsync(dataModel, _vesselTypeRepository);
            docks.Add(dock);
        }

        return docks;
    }

    /// <summary>
    /// Adiciona um novo dock
    /// </summary>
    public async Task Add(Domain.Model.Dock.Dock dock)
    {
        var dockDataModel = DockMapper.ToDataModel(dock);
        await _context.Docks.AddAsync(dockDataModel);
        await _context.SaveChangesAsync();
    }

    /// <summary>
    /// Atualiza um dock existente
    /// </summary>
    public async Task Update(Domain.Model.Dock.Dock dock)
    {
        var dockDataModel = DockMapper.ToDataModel(dock);
        _context.Docks.Update(dockDataModel);
        await _context.SaveChangesAsync();
    }

    /// <summary>
    /// Remove um dock
    /// </summary>
    public async Task Delete(Domain.Model.Dock.Dock dock)
    {
        var dockDataModel = DockMapper.ToDataModel(dock);
        _context.Docks.Remove(dockDataModel);
        await _context.SaveChangesAsync();
    }
}
