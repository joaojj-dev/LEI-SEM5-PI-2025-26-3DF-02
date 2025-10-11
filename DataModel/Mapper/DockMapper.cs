using System.Text.Json;
using Domain.Model.Dock;
using Domain.Model.VesselType;
using Domain.IRepository;
using DataModel.Model;

namespace DataModel.Mapper;

/// <summary>
/// Mapper para conversão entre entidades Dock do domínio e DockDataModel da base de dados
/// Gere a serialização/deserialização dos tipos de embarcação permitidos
/// </summary>
public static class DockMapper
{
    /// <summary>
    /// Converte DockDataModel para entidade Dock do domínio (async devido à necessidade de carregar VesselTypes)
    /// </summary>
    public static async Task<Dock> ToDomainAsync(DockDataModel dataModel, IVesselTypeRepository vesselTypeRepository)
    {
        // Deserializa os IDs dos tipos de embarcação
        var vesselTypeIds = JsonSerializer.Deserialize<List<int>>(dataModel.AllowedVesselTypeIds) ?? new List<int>();
        
        // Carrega os tipos de embarcação da base de dados
        var vesselTypes = new List<VesselType>();
        foreach (var id in vesselTypeIds)
        {
            var vesselType = await vesselTypeRepository.GetVesselTypeById(id);
            if (vesselType != null)
                vesselTypes.Add(vesselType);
        }

        return new Dock
        {
            Id = new DockId(dataModel.Id),
            Name = new DockName(dataModel.Name),
            Location = new DockLocation(dataModel.Location),
            Length = new DockLength(dataModel.Length),
            Depth = new DockDepth(dataModel.Depth),
            MaxDraft = new DockMaxDraft(dataModel.MaxDraft),
            AllowedVesselTypes = new AllowedVesselTypes(vesselTypes),
            CreatedTime = new DockCreatedTime(dataModel.CreatedTime),
            UpdatedTime = new DockUpdatedTime(dataModel.UpdatedTime)
        };
    }

    /// <summary>
    /// Converte entidade Dock do domínio para DockDataModel (para novos docks)
    /// </summary>
    public static DockDataModel ToDataModelForCreate(Dock dock)
    {
        // Serializa os IDs dos tipos de embarcação para JSON
        var vesselTypeIds = dock.AllowedVesselTypes.AllowedTypes.Select(vt => vt.Id.Value).ToList();
        
        return new DockDataModel
        {
            // Don't set Id - let database auto-increment handle it starting from 1
            Name = dock.Name.Name,
            Location = dock.Location.Location,
            Length = dock.Length.Length,
            Depth = dock.Depth.Depth,
            MaxDraft = dock.MaxDraft.MaxDraft,
            AllowedVesselTypeIds = JsonSerializer.Serialize(vesselTypeIds),
            CreatedTime = dock.CreatedTime.CreatedTime,
            UpdatedTime = dock.UpdatedTime.UpdatedTime
        };
    }

    /// <summary>
    /// Converte entidade Dock do domínio para DockDataModel (para updates)
    /// </summary>
    public static DockDataModel ToDataModel(Dock dock)
    {
        // Serializa os IDs dos tipos de embarcação para JSON
        var vesselTypeIds = dock.AllowedVesselTypes.AllowedTypes.Select(vt => vt.Id.Value).ToList();
        
        return new DockDataModel
        {
            Id = dock.Id.Value, // Include ID for existing docks
            Name = dock.Name.Name,
            Location = dock.Location.Location,
            Length = dock.Length.Length,
            Depth = dock.Depth.Depth,
            MaxDraft = dock.MaxDraft.MaxDraft,
            AllowedVesselTypeIds = JsonSerializer.Serialize(vesselTypeIds),
            CreatedTime = dock.CreatedTime.CreatedTime,
            UpdatedTime = dock.UpdatedTime.UpdatedTime
        };
    }

    /// <summary>
    /// Atualiza um DockDataModel existente com dados de uma entidade Dock
    /// </summary>
    public static void UpdateDataModel(DockDataModel dataModel, Dock dock)
    {
        var vesselTypeIds = dock.AllowedVesselTypes.AllowedTypes.Select(vt => vt.Id.Value).ToList();
        
        dataModel.Name = dock.Name.Name;
        dataModel.Location = dock.Location.Location;
        dataModel.Length = dock.Length.Length;
        dataModel.Depth = dock.Depth.Depth;
        dataModel.MaxDraft = dock.MaxDraft.MaxDraft;
        dataModel.AllowedVesselTypeIds = JsonSerializer.Serialize(vesselTypeIds);
        dataModel.UpdatedTime = dock.UpdatedTime.UpdatedTime;
        // Não atualiza CreatedTime nem Id
    }
}
