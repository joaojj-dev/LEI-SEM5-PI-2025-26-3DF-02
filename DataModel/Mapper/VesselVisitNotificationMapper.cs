using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;
using Domain.IRepository;
using Domain.Model;
using Domain.Model.VesselVisitNotification;
using DataModel.Model;
using RepresentativeEntity = Domain.Model.Representative.Representative;
using Domain.Model.Representative;

namespace DataModel.Mapper
{
    // Mapper for conversion between VesselVisitNotification domain entities and DataModel
    public static class VesselVisitNotificationMapper
    {
        // Converts DataModel to Domain entity (async because needs to load related entities)
        public static async Task<VesselVisitNotification> ToDomainAsync(
            VesselVisitNotificationDataModel dataModel,
            IVesselRepository vesselRepository,
            IRepresentativeRepository representativeRepository,
            IDockRepository dockRepository)
        {
            // Load related entities from their repositories
            var vessel = await vesselRepository.GetVesselById(dataModel.VesselId);
            if (vessel == null)
                throw new InvalidOperationException($"Vessel with ID {dataModel.VesselId} not found");

            var representative = representativeRepository.GetById(new RepresentativeId(dataModel.RepresentativeId));
            if (representative == null)
                throw new InvalidOperationException($"Representative with ID {dataModel.RepresentativeId} not found");

            var preferredDock = await dockRepository.GetById(new Domain.Model.Dock.DockId(dataModel.PreferredDockId));
            if (preferredDock == null)
                throw new InvalidOperationException($"Dock with ID {dataModel.PreferredDockId} not found");

            // Deserialize CargoManifest from JSON
            var cargoManifestData = JsonSerializer.Deserialize<CargoManifestData>(dataModel.CargoManifestJson);
            if (cargoManifestData == null)
                throw new InvalidOperationException("Failed to deserialize cargo manifest");

            var containersToUnload = cargoManifestData.ContainersToUnload.Select(DeserializeContainer).ToList();
            var containersToLoad = cargoManifestData.ContainersToLoad.Select(DeserializeContainer).ToList();
            var cargoManifest = new CargoManifest(containersToUnload, containersToLoad);

            // Deserialize CrewList from JSON (optional)
            CrewList? crewList = null;
            if (!string.IsNullOrEmpty(dataModel.CrewListJson))
            {
                var crewData = JsonSerializer.Deserialize<List<CrewMemberData>>(dataModel.CrewListJson);
                if (crewData != null)
                {
                    var crewMembers = crewData.Select(c => new CrewMember(
                        c.Name,
                        new CitizenId(c.CitizenId),
                        new Nationality(c.Nationality)
                    )).ToList();
                    crewList = new CrewList(crewMembers);
                }
            }

            // Deserialize decision logs (optional)
            List<DecisionLog>? decisionLogs = null;
            if (!string.IsNullOrEmpty(dataModel.DecisionLogsJson))
            {
                var logs = JsonSerializer.Deserialize<List<DecisionLogData>>(dataModel.DecisionLogsJson);
                if (logs != null)
                    decisionLogs = logs.Select(l => new DecisionLog(l.OfficerId, (NotificationStatus)l.Outcome, l.Reason)).ToList();
            }

            // Create domain entity using constructor (with status and timestamps from DB)
            return new VesselVisitNotification(
                new VesselVisitNotificationId(dataModel.Id),
                vessel,
                representative,
                preferredDock,
                new EstimatedArrival(dataModel.EstimatedArrival, allowPastDates: true),
                new EstimatedDeparture(dataModel.EstimatedDeparture, allowPastDates: true),
                cargoManifest,
                crewList,
                (NotificationStatus)dataModel.Status,
                dataModel.CreatedAt,
                dataModel.UpdatedAt,
                decisionLogs
            );
        }

        // Converts Domain entity to DataModel
        public static VesselVisitNotificationDataModel ToDataModel(VesselVisitNotification notification)
        {
            // Serialize CargoManifest to JSON
            var cargoManifestData = new CargoManifestData
            {
                ContainersToUnload = notification.CargoManifest.ContainersToUnload.Select(SerializeContainer).ToList(),
                ContainersToLoad = notification.CargoManifest.ContainersToLoad.Select(SerializeContainer).ToList()
            };

            // Serialize CrewList to JSON (if present)
            string? crewListJson = null;
            if (notification.CrewList != null && notification.CrewList.Count > 0)
            {
                var crewData = notification.CrewList.Members.Select(c => new CrewMemberData
                {
                    Name = c.Name,
                    CitizenId = c.CitizenId.Value,
                    Nationality = c.Nationality.Value
                }).ToList();
                crewListJson = JsonSerializer.Serialize(crewData);
            }

            // Serialize decision logs to JSON (if present)
            string? decisionLogsJson = null;
            if (notification.DecisionLogs != null && notification.DecisionLogs.Any())
            {
                var logs = notification.DecisionLogs.Select(d => new DecisionLogData
                {
                    OfficerId = d.OfficerId,
                    Timestamp = d.Timestamp,
                    Outcome = (int)d.Outcome,
                    Reason = d.Reason
                }).ToList();
                decisionLogsJson = JsonSerializer.Serialize(logs);
            }

            return new VesselVisitNotificationDataModel
            {
                Id = notification.Id.Value,
                VesselId = notification.Vessel.Id,
                RepresentativeId = notification.Representative.Id,
                PreferredDockId = notification.PreferredDock.Id.Value,
                EstimatedArrival = notification.EstimatedArrival.Value,
                EstimatedDeparture = notification.EstimatedDeparture.Value,
                CargoManifestJson = JsonSerializer.Serialize(cargoManifestData),
                CrewListJson = crewListJson,
                Status = (int)notification.Status,
                DecisionLogsJson = decisionLogsJson,
                CreatedAt = notification.CreatedAt,
                UpdatedAt = notification.UpdatedAt
            };
        }

        // Helper method to serialize a Container to ContainerData
        private static ContainerData SerializeContainer(Container container)
        {
            return new ContainerData
            {
                ContainerId = container.ContainerId.Value,
                Type = container.ContainerType.Value,
                WeightKg = container.ContainerWeight.ValueInKg,
                Bay = container.ContainerPosition.Bay,
                Row = container.ContainerPosition.Row,
                Tier = container.ContainerPosition.Tier
            };
        }

        // Helper method to deserialize ContainerData to Container
        private static Container DeserializeContainer(ContainerData data)
        {
            return new Container(
                new ContainerId(data.ContainerId),
                new ContainerType(data.Type),
                new ContainerWeight(data.WeightKg),
                new ContainerPosition(data.Bay, data.Row, data.Tier)
            );
        }

        // Helper classes for JSON serialization
        private class CargoManifestData
        {
            public List<ContainerData> ContainersToUnload { get; set; } = new();
            public List<ContainerData> ContainersToLoad { get; set; } = new();
        }

        private class ContainerData
        {
            public string ContainerId { get; set; } = string.Empty;
            public string Type { get; set; } = string.Empty;
            public double WeightKg { get; set; }
            public int Bay { get; set; }
            public int Row { get; set; }
            public int Tier { get; set; }
        }

        private class CrewMemberData
        {
            public string Name { get; set; } = string.Empty;
            public string CitizenId { get; set; } = string.Empty;
            public string Nationality { get; set; } = string.Empty;
        }

        private class DecisionLogData
        {
            public long OfficerId { get; set; }
            public DateTime Timestamp { get; set; }
            public int Outcome { get; set; }
            public string? Reason { get; set; }
        }
    }
}
