namespace Application.DTO.Vessel;

public record VesselDto(
    int Id,
    string ImoNumber,
    string Name,
    string Type,
    string Operator);

public record CreateVesselDto(
    string ImoNumber,
    string Name,
    string Type,
    string Operator);

public record UpdateVesselDto(
    string Name,
    string Type,
    string Operator);