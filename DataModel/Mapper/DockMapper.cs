using System.Text.Json;
using Domain.Model.Dock;
using Domain.Model.VesselType;
using Domain.IRepository;
using DataModel.Model;

namespace DataModel.Mapper;

// Mapper for conversion between Dock domain entities and DockDataModel database models
// Manages serialization/deserialization of allowed vessel types
public static class DockMapper
{
    // Converts DockDataModel to Dock domain entity (async due to need to load VesselTypes)
    public static async Task<Dock> ToDomainAsync(DockDataModel dataModel, IVesselTypeRepository vesselTypeRepository)
    {
        // Deserializes vessel type IDs
        var vesselTypeIds = JsonSerializer.Deserialize<List<int>>(dataModel.AllowedVesselTypeIds) ?? new List<int>();
        
        // Loads vessel types from database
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

    // Converts Dock domain entity to DockDataModel (for new docks)
    public static DockDataModel ToDataModelForCreate(Dock dock)
    {
        // Serializes vessel type IDs to JSON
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

    // Converts Dock domain entity to DockDataModel (for updates)
    public static DockDataModel ToDataModel(Dock dock)
    {
        // Serializes vessel type IDs to JSON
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

    // Updates an existing DockDataModel with data from a Dock entity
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
    }
}
