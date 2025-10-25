using Domain.Model.Dock;
using Domain.IRepository;
using DataModel.Model;
using DataModel.Mapper;
using Microsoft.EntityFrameworkCore;

namespace DataModel.Repository;

/// <summary>
/// Implementação do repositório de Docks para Entity Framework
/// Realiza mapeamento entre entidades Domain e DataModels da base de dados
/// </summary>
public class DockRepository : GenericRepository<Dock>, IDockRepository
{
    private readonly IVesselTypeRepository _vesselTypeRepository;
    private new readonly AbsanteeContext _context; // Use AbsanteeContext instead of DbContext

    public DockRepository(AbsanteeContext context, IVesselTypeRepository vesselTypeRepository) 
        : base(context)
    {
        _context = context;
        _vesselTypeRepository = vesselTypeRepository;
    }

    /// <summary>
    /// Obtém um dock pelo seu ID
    /// </summary>
    public async Task<Dock?> GetById(DockId id)
    {
        var dockDataModel = await _context.Docks
            .FirstOrDefaultAsync(d => d.Id == id.Value);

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
        var dataModel = DockMapper.ToDataModelForCreate(dock);
        _context.Docks.Add(dataModel);
        await _context.SaveChangesAsync();
        
        // Reload the entity from database to get the generated ID
        await _context.Entry(dataModel).ReloadAsync();
        
        // Note: Cannot update dock.Id here since Dock is now immutable
        // The ID will be correct when the dock is retrieved from the database
    }

    /// <summary>
    /// Atualiza um dock existente
    /// </summary>
    public new async Task Update(Dock dock)
    {
        var existingDataModel = await _context.Docks
            .FirstOrDefaultAsync(d => d.Id == dock.Id.Value);

        if (existingDataModel != null)
        {
            // Atualiza os campos do modelo existente
            DockMapper.UpdateDataModel(existingDataModel, dock);
            await _context.SaveChangesAsync();
        }
    }

    /// <summary>
    /// Remove um dock
    /// </summary>
    public async Task Delete(Dock dock)
    {
        var dataModel = await _context.Docks
            .FirstOrDefaultAsync(d => d.Id == dock.Id.Value);

        if (dataModel != null)
        {
            _context.Docks.Remove(dataModel);
            await _context.SaveChangesAsync();
            
            // Check if this was the last dock in the database
            var remainingDocksCount = await _context.Docks.CountAsync();
            if (remainingDocksCount == 0)
            {
                // Reset the AUTOINCREMENT sequence to start from 1 again
                await _context.Database.ExecuteSqlRawAsync("DELETE FROM sqlite_sequence WHERE name='Docks'");
            }
        }
    }
}
