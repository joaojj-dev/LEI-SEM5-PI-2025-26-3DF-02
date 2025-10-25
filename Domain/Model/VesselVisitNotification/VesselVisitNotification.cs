// csharp
using System;
using System.Collections.Generic;
using System.Linq;
using VesselEntity = Domain.Model.Vessel.Vessel;
using RepresentativeEntity = Domain.Model.Representative.Representative;
using DockEntity = Domain.Model.Dock.Dock;

namespace Domain.Model.VesselVisitNotification
{
    public class VesselVisitNotification
    {
        public VesselVisitNotificationId Id { get; private set; }
        public VesselEntity Vessel { get; private set; }
        public RepresentativeEntity Representative { get; private set; }
        public DockEntity PreferredDock { get; private set; }
        public EstimatedArrival EstimatedArrival { get; private set; }
        public EstimatedDeparture EstimatedDeparture { get; private set; }
        public CargoManifest CargoManifest { get; private set; }
        public CrewList? CrewList { get; private set; }
        public DateTime CreatedAt { get; private set; }
        public DateTime UpdatedAt { get; private set; }
        public NotificationStatus Status { get; private set; }
        public IReadOnlyList<DecisionLog> DecisionLogs => _decisionLogs.AsReadOnly();
        private List<DecisionLog> _decisionLogs = new();

        public VesselVisitNotification(
            VesselVisitNotificationId id,
            VesselEntity vessel,
            RepresentativeEntity representative,
            DockEntity preferredDock,
            EstimatedArrival estimatedArrival,
            EstimatedDeparture estimatedDeparture,
            CargoManifest cargoManifest,
            CrewList? crewList,
            NotificationStatus status,
            DateTime createdAt,
            DateTime updatedAt,
            IEnumerable<DecisionLog>? decisionLogs = null)
        {
            if (estimatedDeparture == null) throw new ArgumentNullException(nameof(estimatedDeparture));
            if (estimatedArrival == null) throw new ArgumentNullException(nameof(estimatedArrival));
            if (estimatedDeparture.Value <= estimatedArrival.Value)
                throw new ArgumentException("Estimated departure must be after estimated arrival", nameof(estimatedDeparture));

            Id = id;
            Vessel = vessel;
            Representative = representative;
            PreferredDock = preferredDock;
            EstimatedArrival = estimatedArrival;
            EstimatedDeparture = estimatedDeparture;
            CargoManifest = cargoManifest;
            CrewList = crewList;
            Status = status;
            CreatedAt = createdAt;
            UpdatedAt = updatedAt;

            _decisionLogs = decisionLogs != null ? decisionLogs.ToList() : new List<DecisionLog>();
        }

        // Reconstitution constructor (preserve status/timestamps) - kept for clarity
        public VesselVisitNotification(
            VesselVisitNotificationId id,
            VesselEntity vessel,
            RepresentativeEntity representative,
            DockEntity preferredDock,
            EstimatedArrival estimatedArrival,
            EstimatedDeparture estimatedDeparture,
            CargoManifest cargoManifest,
            CrewList? crewList,
            NotificationStatus status,
            DateTime createdAt,
            DateTime updatedAt)
            : this(id, vessel, representative, preferredDock, estimatedArrival, estimatedDeparture, cargoManifest, crewList, status, createdAt, updatedAt, null)
        {
        }

        private VesselVisitNotification() { }

        public void UpdateEstimatedArrival(EstimatedArrival newArrival)
        {
            if (EstimatedDeparture.Value <= newArrival.Value)
                throw new ArgumentException("New arrival time must be before departure time");

            EstimatedArrival = newArrival;
            UpdatedAt = DateTime.UtcNow;
        }

        public void UpdateEstimatedDeparture(EstimatedDeparture newDeparture)
        {
            if (newDeparture.Value <= EstimatedArrival.Value)
                throw new ArgumentException("New departure time must be after arrival time");

            EstimatedDeparture = newDeparture;
            UpdatedAt = DateTime.UtcNow;
        }

        // New: atomically update both arrival and departure together, validating their relative order
        public void UpdateEstimatedTimes(EstimatedArrival newArrival, EstimatedDeparture newDeparture)
        {
            if (newDeparture == null) throw new ArgumentNullException(nameof(newDeparture));
            if (newArrival == null) throw new ArgumentNullException(nameof(newArrival));

            if (newDeparture.Value <= newArrival.Value)
                throw new ArgumentException("Estimated departure must be after estimated arrival");

            EstimatedArrival = newArrival;
            EstimatedDeparture = newDeparture;
            UpdatedAt = DateTime.UtcNow;
        }

        public void UpdateCargoManifest(CargoManifest newManifest)
        {
            CargoManifest = newManifest;
            UpdatedAt = DateTime.UtcNow;
        }

        public void UpdateCrewList(CrewList? newCrewList)
        {
            CrewList = newCrewList;
            UpdatedAt = DateTime.UtcNow;
        }

        public void Approve(long officerId)
        {
            if (Status != NotificationStatus.Pending)
                throw new InvalidOperationException($"Cannot approve notification with status {Status}");

            Status = NotificationStatus.Approved;
            _decisionLogs.Add(new DecisionLog(officerId, NotificationStatus.Approved));
            UpdatedAt = DateTime.UtcNow;
        }

        public void Reject(long officerId, string reason)
        {
            if (Status != NotificationStatus.Pending)
                throw new InvalidOperationException($"Cannot reject notification with status {Status}");

            Status = NotificationStatus.Rejected;
            _decisionLogs.Add(new DecisionLog(officerId, NotificationStatus.Rejected, reason));
            UpdatedAt = DateTime.UtcNow;
        }

        public void Submit()
        {
            if (Status != NotificationStatus.InProgress)
                throw new InvalidOperationException($"Can only submit notifications with InProgress status");

            Status = NotificationStatus.Pending;
            UpdatedAt = DateTime.UtcNow;
        }

        public void Withdraw()
        {
            if (Status != NotificationStatus.InProgress)
                throw new InvalidOperationException($"Can only withdraw notifications with InProgress status");

            Status = NotificationStatus.Withdrawn;
            UpdatedAt = DateTime.UtcNow;
        }

        public void Resume()
        {
            if (Status != NotificationStatus.Withdrawn)
                throw new InvalidOperationException($"Can only resume withdrawn notifications");

            Status = NotificationStatus.InProgress;
            UpdatedAt = DateTime.UtcNow;
        }

        public bool CanBeEdited()
        {
            return Status == NotificationStatus.InProgress || Status == NotificationStatus.Rejected;
        }

        public void UpdatePreferredDock(DockEntity newDock)
        {
            if (!CanBeEdited())
                throw new InvalidOperationException("Cannot edit notification that is not in progress or rejected");

            PreferredDock = newDock;
            UpdatedAt = DateTime.UtcNow;
        }

        public void UpdateVessel(VesselEntity newVessel)
        {
            if (!CanBeEdited())
                throw new InvalidOperationException("Cannot edit notification that is not in progress");

            Vessel = newVessel;
            UpdatedAt = DateTime.UtcNow;
        }

        public void ReactivateAfterRejection()
        {
            if (Status != NotificationStatus.Rejected)
                return;

            Status = NotificationStatus.InProgress;
            UpdatedAt = DateTime.UtcNow;
        }
    }
}
