using DataModel.Model;
using Domain.Model.Dock;
using Domain.Model.VesselType;
using Domain.IRepository;
using System.Text.Json;

namespace DataModel.Mapper;

/// <summary>
/// Mapper para conversão entre DockDataModel (EF Core) e Dock (Domain)
/// Gerencia a serialização/deserialização dos tipos de embarcação permitidos
/// </summary>
public static class DockMapper
{
    /// <summary>
    /// Converte DockDataModel para entidade Domain Dock
    /// </summary>
    /// <param name="dataModel">Modelo de dados da base de dados</param>
    /// <param name="vesselTypeRepository">Repositório para buscar VesselTypes pelos IDs</param>
    /// <returns>Entidade Dock do domínio</returns>
    public static async Task<Domain.Model.Dock.Dock> ToDomainAsync(DockDataModel dataModel, IVesselTypeRepository vesselTypeRepository)
    {
        // Deserializa os IDs dos tipos de embarcação
        var vesselTypeIds = JsonSerializer.Deserialize<List<int>>(dataModel.AllowedVesselTypeIds);
        
        // Busca os VesselTypes pelos IDs
        var vesselTypes = new List<VesselType>();
        foreach (var id in vesselTypeIds)
        {
            var vesselType = await vesselTypeRepository.GetVesselTypeById(new VesselTypeId(id));
            if (vesselType != null)
                vesselTypes.Add(vesselType);
        }

        return new Domain.Model.Dock.Dock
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
    /// Converte entidade Domain Dock para DockDataModel
    /// </summary>
    /// <param name="dock">Entidade Dock do domínio</param>
    /// <returns>Modelo de dados para persistência</returns>
    public static DockDataModel ToDataModel(Domain.Model.Dock.Dock dock)
    {
        // Serializa os IDs dos tipos de embarcação para JSON
        var vesselTypeIds = dock.AllowedVesselTypes.AllowedTypes.Select(vt => vt.Id.Id).ToList();
        
        return new DockDataModel
        {
            Id = dock.Id.Id,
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
}
