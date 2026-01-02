using Application.DTO;

namespace Application.Services.ComplementaryTask;

public interface IComplementaryTaskService
{
    Task<ComplementaryTaskDTO> CreateAsync(CreateComplementaryTaskDTO dto);
    Task<ComplementaryTaskDTO?> GetByIdAsync(Guid id);
    Task<IEnumerable<ComplementaryTaskDTO>> GetAllAsync();
    Task<IEnumerable<ComplementaryTaskDTO>> GetByVesselVisitIdAsync(int vesselVisitId);
    Task<ComplementaryTaskDTO?> UpdateAsync(Guid id, UpdateComplementaryTaskDTO dto);
    Task<ComplementaryTaskDTO?> StartTaskAsync(Guid id);
    Task<ComplementaryTaskDTO?> CompleteTaskAsync(Guid id, DateTime endTime);
    Task<ComplementaryTaskDTO?> CancelTaskAsync(Guid id);
}

