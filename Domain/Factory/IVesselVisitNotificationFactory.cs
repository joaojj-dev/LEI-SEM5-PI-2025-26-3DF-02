using Domain.Model.VesselVisitNotification;
using Domain.Model.Representative;
using Domain.Model.Dock;
using Domain.Model.Vessel;

namespace Domain.Factory;

public interface IVesselVisitNotificationFactory
{
    VesselVisitNotification CreateNotification(
        Vessel vessel,
        Representative representative,
        Dock dock,
        EstimatedArrival estimatedArrival,
        EstimatedDeparture estimatedDeparture,
        CargoManifest cargoManifest,
        CrewList? crewList);
}