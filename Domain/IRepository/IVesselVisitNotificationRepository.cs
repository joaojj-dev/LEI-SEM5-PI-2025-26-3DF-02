using Domain.Model.VesselVisitNotification;

namespace Domain.IRepository;

// Repository interface for VesselVisitNotification aggregate
// Defines the contract for data access operations
public interface IVesselVisitNotificationRepository
{
    // Adds a new vessel visit notification to the repository
    Task Add(VesselVisitNotification notification);
    
    // Updates an existing vessel visit notification
    Task Update(VesselVisitNotification notification);
    
    // Deletes a vessel visit notification
    Task Delete(VesselVisitNotification notification);
    
    // Retrieves a notification by its ID
    Task<VesselVisitNotification?> GetById(VesselVisitNotificationId id);
    
    // Retrieves all notifications
    Task<IEnumerable<VesselVisitNotification>> GetAll();
    
    // Retrieves notifications by status
    Task<IEnumerable<VesselVisitNotification>> GetByStatus(NotificationStatus status);
    
    // Retrieves notifications by vessel ID
    Task<IEnumerable<VesselVisitNotification>> GetByVesselId(int vesselId);
    
    // Retrieves notifications by representative ID
    Task<IEnumerable<VesselVisitNotification>> GetByRepresentativeId(long representativeId);
}