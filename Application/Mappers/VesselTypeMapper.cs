namespace Application.Mappers;

using Application.DTO.VesselType;
using Domain.Model.VesselType;

public static class VesselTypeMapper
{
    public static VesselTypeDto ToDto(VesselType vesselType)
    {
        return new VesselTypeDto(
            vesselType.Id.Value,
            vesselType.Name.Value,
            vesselType.Description.Value,
            vesselType.Capacity.Value,
            vesselType.MaxNumberOfRows.Value,
            vesselType.MaxNumberOfBays.Value,
            vesselType.MaxNumberOfTiers.Value,
            vesselType.Size.Value,
            vesselType.MinDockLength.Value,
            vesselType.MaxSTSNumber.Value,
            vesselType.VolumeOfContainers.Value,
            vesselType.MaxTEUCapacity.Value);
    }

    public static List<VesselTypeDto> ToDto(List<VesselType> vesselTypes)
    {
        return vesselTypes.Select(ToDto).ToList();
    }

    public static VesselType ToDomain(CreateVesselTypeDto dto)
    {
        return new VesselType(
            VesselTypeName.Create(dto.Name),
            VesselTypeDescription.Create(dto.Description),
            Capacity.Create(dto.Capacity),
            MaxRows.Create(dto.MaxNumberOfRows),
            MaxBays.Create(dto.MaxNumberOfBays),
            MaxTiers.Create(dto.MaxNumberOfTiers),
            Size.Create(dto.Size),
            MinDockLength.Create(dto.MinDockLength),
            MaxSTSNumber.Create(dto.MaxSTSNumber),
            VolumeOfContainers.Create(dto.VolumeOfContainers),
            MaxTEUCapacity.Create(dto.MaxTEUCapacity));
    }
}