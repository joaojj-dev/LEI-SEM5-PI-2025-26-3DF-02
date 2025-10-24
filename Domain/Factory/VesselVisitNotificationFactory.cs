// csharp
using System;
using Domain.Model.VesselVisitNotification;
using Domain.Model.Representative;
using Domain.Model.Dock;
using Domain.Model.Vessel;

namespace Domain.Factory;

public class VesselVisitNotificationFactory : IVesselVisitNotificationFactory
{
    public VesselVisitNotification CreateNotification(
        Vessel vessel,
        Representative representative,
        Dock dock,
        EstimatedArrival estimatedArrival,
        EstimatedDeparture estimatedDeparture,
        CargoManifest cargoManifest,
        CrewList? crewList)
    {
        var id = new VesselVisitNotificationId(); // Auto-generated
        var now = DateTime.UtcNow;

        return new VesselVisitNotification(
            id,
            vessel,
            representative,
            dock,
            estimatedArrival,
            estimatedDeparture,
            cargoManifest,
            crewList,
            NotificationStatus.InProgress,
            now,
            now
        );
    }
}