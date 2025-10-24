// csharp
// File: `Application/IService/IVesselVisitNotificationService.cs`
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.VesselVisitNotification;
using Domain.Model.VesselVisitNotification;

namespace Application.IService
{
    public interface IVesselVisitNotificationService
    {
        Task<VesselVisitNotificationResponseDTO> CreateNotification(CreateVesselVisitNotificationDTO dto);
        Task<VesselVisitNotificationResponseDTO?> UpdateNotification(int id, UpdateVesselVisitNotificationDTO dto);
        Task<bool> DeleteNotification(int id);
        Task<VesselVisitNotificationResponseDTO?> GetById(int id);
        Task<IEnumerable<VesselVisitNotificationResponseDTO>> GetAll();
        Task<IEnumerable<VesselVisitNotificationResponseDTO>> GetByStatus(NotificationStatus status);
        Task<IEnumerable<VesselVisitNotificationResponseDTO>> GetByVesselId(int vesselId);
        Task<IEnumerable<VesselVisitNotificationResponseDTO>> GetByRepresentativeId(long representativeId);

        // Assinaturas atualizadas — incluir officerId e reason
        Task<VesselVisitNotificationResponseDTO?> ApproveNotification(int id, long officerId);
        Task<VesselVisitNotificationResponseDTO?> RejectNotification(int id, long officerId, string reason);

        Task<VesselVisitNotificationResponseDTO?> SubmitNotification(int id);
        Task<VesselVisitNotificationResponseDTO?> WithdrawNotification(int id);
        Task<VesselVisitNotificationResponseDTO?> ResumeNotification(int id);
    }
}
