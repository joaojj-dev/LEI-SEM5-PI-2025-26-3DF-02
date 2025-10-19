// csharp
namespace Application.Mappers
{
    using System.Collections.Generic;
    using System.Linq;
    using Application.DTO.Vessel;
    using Domain.Model.Vessel;
    using Domain.Model.VesselType;

    public static class VesselMapper
    {
        public static VesselDto ToDto(Vessel vessel)
        {
            return new VesselDto(
                vessel.Id,
                vessel.ImoNumber?.ToString() ?? string.Empty,
                vessel.Name?.ToString() ?? string.Empty,
                vessel.VesselType?.Name ?? string.Empty,
                vessel.Operator?.ToString() ?? string.Empty
            );
        }

        public static List<VesselDto> ToDto(List<Vessel> vessels)
        {
            return vessels.Select(ToDto).ToList();
        }

        public static Vessel ToDomain(CreateVesselDto dto, VesselType vesselType)
        {
            var vessel = new Vessel(
                dto.ImoNumber,
                dto.Name,
                vesselType,
                dto.Operator
            );

            return vessel;
        }
    }
}
