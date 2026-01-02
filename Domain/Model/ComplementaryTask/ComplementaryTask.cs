using System;
using Domain.Model.ComplementaryTaskCategory;
using Domain.Model.VesselVisitNotification;

namespace Domain.Model.ComplementaryTask;

public class ComplementaryTask
{
    public ComplementaryTaskId Id { get; private set; }
    public ComplementaryTaskCategoryId CategoryId { get; private set; }
    public VesselVisitNotificationId VesselVisitId { get; private set; }
    public string ResponsibleTeam { get; private set; }
    public DateTime StartTime { get; private set; }
    public DateTime? EndTime { get; private set; }
    public ComplementaryTaskStatus Status { get; private set; }
    public bool IsSuspending { get; private set; }

    // Parameterless constructor for Entity Framework
    private ComplementaryTask() { }

    public ComplementaryTask(
        ComplementaryTaskId id,
        ComplementaryTaskCategoryId categoryId,
        VesselVisitNotificationId vesselVisitId,
        string responsibleTeam,
        DateTime startTime,
        bool isSuspending)
    {
        Id = id ?? throw new ArgumentNullException(nameof(id));
        CategoryId = categoryId ?? throw new ArgumentNullException(nameof(categoryId));
        VesselVisitId = vesselVisitId ?? throw new ArgumentNullException(nameof(vesselVisitId));
        ResponsibleTeam = responsibleTeam ?? throw new ArgumentNullException(nameof(responsibleTeam));
        StartTime = startTime;
        Status = ComplementaryTaskStatus.Planned;
        IsSuspending = isSuspending;
    }

    // Reconstitution constructor
    public ComplementaryTask(
        ComplementaryTaskId id,
        ComplementaryTaskCategoryId categoryId,
        VesselVisitNotificationId vesselVisitId,
        string responsibleTeam,
        DateTime startTime,
        DateTime? endTime,
        ComplementaryTaskStatus status,
        bool isSuspending)
    {
        Id = id;
        CategoryId = categoryId;
        VesselVisitId = vesselVisitId;
        ResponsibleTeam = responsibleTeam;
        StartTime = startTime;
        EndTime = endTime;
        Status = status;
        IsSuspending = isSuspending;
    }

    public void Start()
    {
        if (Status != ComplementaryTaskStatus.Planned)
            throw new InvalidOperationException("Task can only be started from Planned status.");
        
        Status = ComplementaryTaskStatus.Ongoing;
    }

    public void Complete(DateTime endTime)
    {
        if (Status != ComplementaryTaskStatus.Ongoing)
            throw new InvalidOperationException("Task can only be completed from Ongoing status.");
        
        if (endTime < StartTime)
            throw new ArgumentException("End time cannot be before start time.");

        EndTime = endTime;
        Status = ComplementaryTaskStatus.Completed;
    }

    public void Cancel()
    {
        if (Status == ComplementaryTaskStatus.Completed)
            throw new InvalidOperationException("Cannot cancel a completed task.");

        Status = ComplementaryTaskStatus.Cancelled;
    }
    
    public void Update(string responsibleTeam, DateTime startTime, bool isSuspending)
    {
        ResponsibleTeam = responsibleTeam ?? throw new ArgumentNullException(nameof(responsibleTeam));
        StartTime = startTime;
        IsSuspending = isSuspending;
    }
}
