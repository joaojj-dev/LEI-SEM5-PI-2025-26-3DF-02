namespace Domain.Model.VesselVisitNotification;

// Represents the status of a vessel visit notification
public enum NotificationStatus
{
    // Notification has been submitted and is awaiting approval
    Pending = 0,
    
    // Notification has been approved by port authority
    Approved = 1,
    
    // Notification has been rejected by port authority
    Rejected = 2,
    
    // Notification used to change info on Vessel Visit Notification before submission
    InProgress = 3,
    
    // Notification used to mark a VVN that is not intended to happen and to keep his data instead of deleted it
    Withdrawn = 4
}