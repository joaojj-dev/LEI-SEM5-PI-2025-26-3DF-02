using Application.DTO.Dock;
using Application.Mappers;

namespace Application.Mappers;

// Mapper responsible for converting Dock entities from domain to application DTOs
// Follows the Mapper pattern to separate Domain and Application layers
public static class DockMapper
{
    // Converts a Dock entity from domain to an application DTO
    // param dock: Domain Dock entity with value objects
    // returns: DTO with simple properties for JSON serialization
    public static DockDto ToDto(Domain.Model.Dock.Dock dock)
    {
        return new DockDto
        {
            // Extracts the primitive value from DockId value object
            Id = dock.Id.Value,
            // Extracts the string value from DockName value object
            Name = dock.Name.Name,
            // Extracts the string value from DockLocation value object
            Location = dock.Location.Location,
            // Extracts the double value from DockLength value object
            Length = dock.Length.Length,
            // Extracts the double value from DockDepth value object
            Depth = dock.Depth.Depth,
            // Extracts the double value from DockMaxDraft value object
            MaxDraft = dock.MaxDraft.MaxDraft,
            // Converts the list of VesselType entities to DTOs using VesselTypeMapper
            AllowedVesselTypes = dock.AllowedVesselTypes.AllowedTypes
                .Select(vt => VesselTypeMapper.ToDto(vt))
                .ToList(),
            // Extracts the DateTime value from DockCreatedTime value object
            CreatedTime = dock.CreatedTime.CreatedTime,
            // Extracts the DateTime value from DockUpdatedTime value object
            UpdatedTime = dock.UpdatedTime.UpdatedTime
        };
    }

    // Converts a collection of Dock entities from domain to a collection of DTOs
    // param docks: Collection of domain Dock entities
    // returns: Collection of corresponding DTOs
    public static IEnumerable<DockDto> ToDto(IEnumerable<Domain.Model.Dock.Dock> docks)
    {
        // Applies ToDto conversion to each element in the collection
        return docks.Select(ToDto);
    }
}
