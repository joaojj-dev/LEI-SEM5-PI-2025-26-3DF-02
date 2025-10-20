﻿using RepresentativeEntity = Domain.Model.Representative.Representative;

namespace Domain.Model.VesselVisitNotification;

// Aggregate root for vessel visit notification
// Represents a notification submitted by a shipping agent for a vessel's visit to the port
public class VesselVisitNotification
{
    // Unique identifier for the notification
    public VesselVisitNotificationId Id { get; private set; }
    
    // Reference to the vessel making the visit
    public Vessel.Vessel Vessel { get; private set; }
    
    // Reference to the shipping agent representative submitting the notification
    public RepresentativeEntity Representative { get; private set; }
    
    // Preferred dock for berthing (reference to Dock aggregate)
    public Dock.Dock PreferredDock { get; private set; }
    
    // Estimated time of arrival at the port
    public EstimatedArrival EstimatedArrival { get; private set; }
    
    // Estimated time of departure from the port
    public EstimatedDeparture EstimatedDeparture { get; private set; }
    
    // Cargo manifest with containers to load/unload
    public CargoManifest CargoManifest { get; private set; }
    
    // Optional crew list (required for security protocols when necessary)
    public CrewList? CrewList { get; private set; }
    
    // Timestamp when notification was created
    public DateTime CreatedAt { get; private set; }
    
    // Timestamp when notification was last updated
    public DateTime UpdatedAt { get; private set; }
    
    // Status of the notification (Pending, Approved, Rejected)
    public NotificationStatus Status { get; private set; }

    // Constructor for creating a new vessel visit notification
    public VesselVisitNotification(
        VesselVisitNotificationId id,
        Vessel.Vessel vessel,
        RepresentativeEntity representative,
        Dock.Dock preferredDock,
        EstimatedArrival estimatedArrival,
        EstimatedDeparture estimatedDeparture,
        CargoManifest cargoManifest,
        CrewList? crewList = null)
    {
        // Validate estimated departure is after arrival
        if (estimatedDeparture.Value <= estimatedArrival.Value)
            throw new ArgumentException("Estimated departure must be after estimated arrival");

        Id = id;
        Vessel = vessel;
        Representative = representative;
        PreferredDock = preferredDock;
        EstimatedArrival = estimatedArrival;
        EstimatedDeparture = estimatedDeparture;
        CargoManifest = cargoManifest;
        CrewList = crewList;
        CreatedAt = DateTime.UtcNow;
        UpdatedAt = DateTime.UtcNow;
        Status = NotificationStatus.InProgress;
    }

    // Constructor for reconstituting from database (preserves status and timestamps)
    public VesselVisitNotification(
        VesselVisitNotificationId id,
        Vessel.Vessel vessel,
        RepresentativeEntity representative,
        Dock.Dock preferredDock,
        EstimatedArrival estimatedArrival,
        EstimatedDeparture estimatedDeparture,
        CargoManifest cargoManifest,
        CrewList? crewList,
        NotificationStatus status,
        DateTime createdAt,
        DateTime updatedAt)
    {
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
    }

    // Empty constructor for EF Core
    private VesselVisitNotification() { }

    // Updates the estimated arrival time
    public void UpdateEstimatedArrival(EstimatedArrival newArrival)
    {
        // Ensure departure is still after arrival
        if (EstimatedDeparture.Value <= newArrival.Value)
            throw new ArgumentException("New arrival time must be before departure time");

        EstimatedArrival = newArrival;
        UpdatedAt = DateTime.UtcNow;
    }

    // Updates the estimated departure time
    public void UpdateEstimatedDeparture(EstimatedDeparture newDeparture)
    {
        // Ensure departure is after arrival
        if (newDeparture.Value <= EstimatedArrival.Value)
            throw new ArgumentException("New departure time must be after arrival time");

        EstimatedDeparture = newDeparture;
        UpdatedAt = DateTime.UtcNow;
    }

    // Updates the cargo manifest
    public void UpdateCargoManifest(CargoManifest newManifest)
    {
        CargoManifest = newManifest;
        UpdatedAt = DateTime.UtcNow;
    }

    // Updates the crew list
    public void UpdateCrewList(CrewList? newCrewList)
    {
        CrewList = newCrewList;
        UpdatedAt = DateTime.UtcNow;
    }

    // Approves the notification
    public void Approve()
    {
        if (Status != NotificationStatus.Pending)
            throw new InvalidOperationException($"Cannot approve notification with status {Status}");

        Status = NotificationStatus.Approved;
        UpdatedAt = DateTime.UtcNow;
    }

    // Rejects the notification
    public void Reject()
    {
        if (Status != NotificationStatus.Pending)
            throw new InvalidOperationException($"Cannot reject notification with status {Status}");

        Status = NotificationStatus.Rejected;
        UpdatedAt = DateTime.UtcNow;
    }
    
    // Submitted state for approval
    public void Submit()
    {
        if (Status != NotificationStatus.InProgress)
            throw new InvalidOperationException($"Can only submit notifications with InProgress status");
        
        Status = NotificationStatus.Pending;
        UpdatedAt = DateTime.UtcNow;
    }
    
    // Withdraw VNN Request
    public void Withdraw()
    {
        if (Status != NotificationStatus.InProgress)
            throw new InvalidOperationException($"Can only withdraw notifications with InProgress status");
        
        Status = NotificationStatus.Withdrawn;
        UpdatedAt = DateTime.UtcNow;
    }
    
    // US 2.2.9 - Retomar notificação retirada
    public void Resume()
    {
        if (Status != NotificationStatus.Withdrawn)
            throw new InvalidOperationException($"Can only resume withdrawn notifications");
        
        Status = NotificationStatus.InProgress;
        UpdatedAt = DateTime.UtcNow;
    }
    
    // Check if VVN can be edited
    public bool CanBeEdited()
    {
        return Status == NotificationStatus.InProgress;
    }
    
    // Update Dock Preference
    public void UpdatePreferredDock(Dock.Dock newDock)
    {
        if (!CanBeEdited())
            throw new InvalidOperationException("Cannot edit notification that is not in progress");
        
        PreferredDock = newDock;
        UpdatedAt = DateTime.UtcNow;
    }
    
    // Update Vessel in VVN
    public void UpdateVessel(Vessel.Vessel newVessel)
    {
        if (!CanBeEdited())
            throw new InvalidOperationException("Cannot edit notification that is not in progress");
        
        Vessel = newVessel;
        UpdatedAt = DateTime.UtcNow;
    }
    
public void ChangeStatus(NotificationStatus newStatus)
    {
        if (Status == NotificationStatus.Approved && newStatus != NotificationStatus.Withdrawn)
            throw new InvalidOperationException("Approved notifications can only be withdrawn");
        
        if (Status == NotificationStatus.Rejected && newStatus != NotificationStatus.Withdrawn)
            throw new InvalidOperationException("Rejected notifications can only be withdrawn");
        
        Status = newStatus;
    }
    
}
