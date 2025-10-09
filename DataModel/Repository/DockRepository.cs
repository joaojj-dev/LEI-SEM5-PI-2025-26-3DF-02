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
public class DockRepository : GenericRepository<Dock>, IDockRepository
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
    public async Task<Dock?> GetById(DockId id)
    {
        var dockDataModel = await _context.Docks
            .FirstOrDefaultAsync(d => d.Id == id.Id);

        return dockDataModel != null ? await DockMapper.ToDomainAsync(dockDataModel, _vesselTypeRepository) : null;
    }

    /// <summary>
    /// Obtém todos os docks
    /// </summary>
    public new async Task<IEnumerable<Dock>> GetAll()
    {
        var dockDataModels = await _context.Docks.ToListAsync();
        var docks = new List<Dock>();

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
    public new async Task Add(Dock dock)
    {
        var dockDataModel = DockMapper.ToDataModel(dock);
        
        // Remove o ID para permitir que a base de dados gere automaticamente (AUTOINCREMENT)
        dockDataModel.Id = 0;
        
        await _context.Docks.AddAsync(dockDataModel);
        await _context.SaveChangesAsync();
        
        // Atualiza o ID da entidade Domain com o valor gerado pela base de dados
        dock.Id = new DockId(dockDataModel.Id);
    }

    /// <summary>
    /// Atualiza um dock existente
    /// </summary>
    public async Task Update(Dock dock)
    {
        // Busca a entidade existente que já está sendo tracked pelo EF Core
        var existingDockDataModel = await _context.Docks
            .FirstOrDefaultAsync(d => d.Id == dock.Id.Id);

        if (existingDockDataModel == null)
        {
            throw new ArgumentException($"Dock with ID {dock.Id.Id} not found");
        }

        // Atualiza as propriedades da entidade existente (que já está sendo tracked)
        existingDockDataModel.Name = dock.Name.Name;
        existingDockDataModel.Location = dock.Location.Location;
        existingDockDataModel.Length = dock.Length.Length;
        existingDockDataModel.Depth = dock.Depth.Depth;
        existingDockDataModel.MaxDraft = dock.MaxDraft.MaxDraft;
        existingDockDataModel.AllowedVesselTypeIds = System.Text.Json.JsonSerializer.Serialize(
            dock.AllowedVesselTypes.AllowedTypes.Select(vt => vt.Id.Id).ToList());
        existingDockDataModel.UpdatedTime = dock.UpdatedTime.UpdatedTime;

        // O EF Core detecta automaticamente as mudanças na entidade tracked
        await _context.SaveChangesAsync();
    }

    /// <summary>
    /// Remove um dock
    /// </summary>
    public async Task Delete(Dock dock)
    {
        var dockDataModel = DockMapper.ToDataModel(dock);
        _context.Docks.Remove(dockDataModel);
        await _context.SaveChangesAsync();
    }
}
