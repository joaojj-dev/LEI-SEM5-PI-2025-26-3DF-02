namespace Domain.Model.VesselVisitNotification;

// Represents the status of a vessel visit notification
public enum NotificationStatus
{
    // Notification has been submitted and is awaiting approval
    Pending = 0,
    
    // Notification has been approved by port authority
    Approved = 1,
    
    // Notification has been rejected by port authority
    Rejected = 2
}


