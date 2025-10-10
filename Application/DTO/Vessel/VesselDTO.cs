namespace Application.DTO.Vessel;

public record VesselDto(
    int Id,
    string Name,
    string Type,
    double Length,
    string Operator);

public record CreateVesselDto(
    string ImoNumber,
    string Name,
    string Type,
    double Length,
    string Operator);

public record UpdateVesselDto(
    string Name,
    string Type,
    double Length,
    string Operator);