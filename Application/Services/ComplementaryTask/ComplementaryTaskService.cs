using Application.DTO;
using Application.Mappers;
using Domain.IRepository;
using Domain.Model.ComplementaryTask;
using Domain.Model.ComplementaryTaskCategory;
using Domain.Model.VesselVisitNotification;
using UnitOfWork;

namespace Application.Services.ComplementaryTask;

public class ComplementaryTaskService : IComplementaryTaskService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IComplementaryTaskRepository _repository;

    public ComplementaryTaskService(IUnitOfWork unitOfWork, IComplementaryTaskRepository repository)
    {
        _unitOfWork = unitOfWork;
        _repository = repository;
    }

    public async Task<ComplementaryTaskDTO> CreateAsync(CreateComplementaryTaskDTO dto)
    {
        var startTime = DateTime.SpecifyKind(dto.StartTime, DateTimeKind.Utc);

        var task = new Domain.Model.ComplementaryTask.ComplementaryTask(
            new ComplementaryTaskId(Guid.NewGuid()),
            new ComplementaryTaskCategoryId(dto.CategoryId),
            new VesselVisitNotificationId(dto.VesselVisitId),
            dto.ResponsibleTeam,
            startTime,
            dto.IsSuspending
        );

        _repository.Add(task);
        await _unitOfWork.CompleteAsync();

        return ComplementaryTaskDtoMapper.ToDto(task);
    }

    public async Task<ComplementaryTaskDTO?> GetByIdAsync(Guid id)
    {
        var task = await _repository.GetByIdAsync(new ComplementaryTaskId(id));
        return task != null ? ComplementaryTaskDtoMapper.ToDto(task) : null;
    }

    public async Task<IEnumerable<ComplementaryTaskDTO>> GetAllAsync()
    {
        var tasks = await _repository.GetAllAsync();
        return ComplementaryTaskDtoMapper.ToDto(tasks);
    }

    public async Task<IEnumerable<ComplementaryTaskDTO>> GetByVesselVisitIdAsync(int vesselVisitId)
    {
        var tasks = await _repository.GetByVesselVisitIdAsync(new VesselVisitNotificationId(vesselVisitId));
        return ComplementaryTaskDtoMapper.ToDto(tasks);
    }

    public async Task<ComplementaryTaskDTO?> UpdateAsync(Guid id, UpdateComplementaryTaskDTO dto)
    {
        var task = await _repository.GetByIdAsync(new ComplementaryTaskId(id));
        if (task == null) return null;

        var startTime = DateTime.SpecifyKind(dto.StartTime, DateTimeKind.Utc);
        task.Update(dto.ResponsibleTeam, startTime, dto.IsSuspending);
        
        _repository.Update(task); // Ensure repository has Update method or tracking works
        await _unitOfWork.CompleteAsync();

        return ComplementaryTaskDtoMapper.ToDto(task);
    }

    public async Task<ComplementaryTaskDTO?> StartTaskAsync(Guid id)
    {
        var task = await _repository.GetByIdAsync(new ComplementaryTaskId(id));
        if (task == null) return null;

        task.Start();
        
        _repository.Update(task);
        await _unitOfWork.CompleteAsync();

        return ComplementaryTaskDtoMapper.ToDto(task);
    }

    public async Task<ComplementaryTaskDTO?> CompleteTaskAsync(Guid id, DateTime endTime)
    {
        var task = await _repository.GetByIdAsync(new ComplementaryTaskId(id));
        if (task == null) return null;

        var utcEndTime = DateTime.SpecifyKind(endTime, DateTimeKind.Utc);
        task.Complete(utcEndTime);
        
        _repository.Update(task);
        await _unitOfWork.CompleteAsync();

        return ComplementaryTaskDtoMapper.ToDto(task);
    }

    public async Task<ComplementaryTaskDTO?> CancelTaskAsync(Guid id)
    {
        var task = await _repository.GetByIdAsync(new ComplementaryTaskId(id));
        if (task == null) return null;

        task.Cancel();
        
        _repository.Update(task);
        await _unitOfWork.CompleteAsync();

        return ComplementaryTaskDtoMapper.ToDto(task);
    }
}
