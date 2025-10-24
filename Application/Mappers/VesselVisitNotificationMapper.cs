using Application.DTOs.VesselVisitNotification;
using Domain.Model;
using Domain.Model.Representative;
using Domain.Model.VesselVisitNotification;

namespace Application.Mappers;

public static class VesselVisitNotificationMapper
{
    public static VesselVisitNotificationResponseDTO ToDto(Domain.Model.VesselVisitNotification.VesselVisitNotification notification)
    {
        return new VesselVisitNotificationResponseDTO
        {
            Id = notification.Id.Value,
            VesselId = notification.Vessel.Id,
            VesselName = notification.Vessel.Name?.ToString() ?? string.Empty,
            RepresentativeId = notification.Representative.Id,
            PreferredDockId = notification.PreferredDock.Id.Value,
            EstimatedArrival = notification.EstimatedArrival.Value,
            EstimatedDeparture = notification.EstimatedDeparture.Value,
            Status = notification.Status.ToString(),
            CreatedAt = notification.CreatedAt,
            UpdatedAt = notification.UpdatedAt,
            CargoManifest = ToCargoManifestDto(notification.CargoManifest),
            CrewList = notification.CrewList?.Members.Select(ToCrewMemberDto).ToList(),
            DecisionLogs = notification.DecisionLogs?.Select(ToDecisionLogDto).ToList()
        };
    }
    private static DecisionLogDto ToDecisionLogDto(DecisionLog log)
    {
        return new DecisionLogDto
        {
            OfficerId = log.OfficerId,
            Timestamp = log.Timestamp,
            Outcome = log.Outcome.ToString(),
            Reason = log.Reason
        };
    }

    private static CargoManifestDto ToCargoManifestDto(CargoManifest manifest)
    {
        return new CargoManifestDto
        {
            ContainersToUnload = manifest.ContainersToUnload.Select(ToContainerDto).ToList(),
            ContainersToLoad = manifest.ContainersToLoad.Select(ToContainerDto).ToList()
        };
    }

    private static ContainerDto ToContainerDto(Container container)
    {
        return new ContainerDto
        {
            ContainerId = container.ContainerId.Value,
            Type = container.ContainerType.Value,
            WeightKg = container.ContainerWeight.ValueInKg,
            Bay = container.ContainerPosition.Bay,
            Row = container.ContainerPosition.Row,
            Tier = container.ContainerPosition.Tier
        };
    }

    private static CrewMemberDto ToCrewMemberDto(CrewMember member)
    {
        return new CrewMemberDto
        {
            Name = member.Name,
            CitizenId = member.CitizenId.Value,
            Nationality = member.Nationality.Value
        };
    }
    
    public static CargoManifest ToCargoManifestDomain(CargoManifestDto dto)
    {
        return new CargoManifest(
            dto.ContainersToUnload.Select(ToContainerDomain),
            dto.ContainersToLoad.Select(ToContainerDomain)
        );
    }

    private static Container ToContainerDomain(ContainerDto dto)
    {
        return new Container(
            new ContainerId(dto.ContainerId),
            new ContainerType(dto.Type),
            new ContainerWeight(dto.WeightKg),
            new ContainerPosition(dto.Bay, dto.Row, dto.Tier)
        );
    }

    public static CrewList ToCrewListDomain(List<CrewMemberDto> dtos)
    {
        // Ao criar o CitizenId, passamos também a nacionalidade indicada no DTO para
        // tentar validar esse formato específico primeiro (evita exceptions de validators
        // de países que não suportam certos formatos).
        var members = dtos.Select(dto => new CrewMember(
            dto.Name,
            new CitizenId(dto.CitizenId, dto.Nationality),
            new Nationality(dto.Nationality)
        )).ToList();

        return new CrewList(members);
    }
}