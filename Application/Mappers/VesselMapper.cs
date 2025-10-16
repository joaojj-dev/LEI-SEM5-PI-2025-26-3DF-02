namespace Application.Mappers
{
    using Application.DTO.Vessel;
    using Domain.Model.Vessel;
    using Domain.Model.VesselType;

    public static class VesselMapper
    {
        public static VesselDto ToDto(Vessel vessel)
        {
            return new VesselDto(
                vessel.Id, 
                vessel.Name,
                vessel.VesselType?.Name ?? string.Empty,
                vessel.Length,
                vessel.Operator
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

            vessel.Length = dto.Length;
            return vessel;
        }
    }
}