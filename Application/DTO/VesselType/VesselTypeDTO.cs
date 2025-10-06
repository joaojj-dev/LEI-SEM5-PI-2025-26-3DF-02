namespace Application.DTO.VesselType;

public record VesselTypeDto(
    int Id,
    string Name,
    string Description,
    int Capacity,
    int MaxNumberOfRows,
    int MaxNumberOfBays,
    int MaxNumberOfTiers,
    double Size,
    double MinDockLength,
    int MaxSTSNumber,
    double VolumeOfContainers,
    int MaxTEUCapacity);

public record CreateVesselTypeDto(
    string Name,
    string Description,
    int Capacity,
    int MaxNumberOfRows,
    int MaxNumberOfBays,
    int MaxNumberOfTiers,
    double Size,
    double MinDockLength,
    int MaxSTSNumber,
    double VolumeOfContainers,
    int MaxTEUCapacity);

public record UpdateVesselTypeDto(
    string Name,
    string Description,
    int Capacity,
    int MaxNumberOfRows,
    int MaxNumberOfBays,
    int MaxNumberOfTiers,
    double Size,
    double MinDockLength,
    int MaxSTSNumber,
    double VolumeOfContainers,
    int MaxTEUCapacity);