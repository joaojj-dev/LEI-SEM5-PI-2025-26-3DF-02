using OEM.Backend.Services;

namespace OEM.Backend.Models;

public class OperationPlan : IEntityWithId
{
    public Guid Id { get; set; }
    public string PlanName { get; set; } = string.Empty;
    public string PlanningRunId { get; set; } = string.Empty;
    public DateTimeOffset GeneratedAt { get; set; } = DateTimeOffset.UtcNow;
    public string StrategyUsed { get; set; } = string.Empty;
    public string TargetDate { get; set; } = string.Empty;
    public string CreatedBy { get; set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public string Status { get; set; } = "Draft";
    public string? Notes { get; set; }
    public List<PlannedOperation> Operations { get; set; } = [];

    // Audit fields for tracking changes (US 4.1.4)
    public string? LastModifiedBy { get; set; }
    public DateTimeOffset? LastModifiedAt { get; set; }
    public string? LastModificationReason { get; set; }
    public List<OperationPlanChangeLog> ChangeHistory { get; set; } = [];
}

public class OperationPlanChangeLog : IEntityWithId
{
    public Guid Id { get; set; }
    public Guid OperationPlanId { get; set; }
    public DateTimeOffset ChangedAt { get; set; } = DateTimeOffset.UtcNow;
    public string ChangedBy { get; set; } = string.Empty;
    public string ChangeReason { get; set; } = string.Empty;
    public string? FieldsChanged { get; set; }
    public string? OldValues { get; set; }
    public string? NewValues { get; set; }
}

public class ValidationWarning
{
    public string Field { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Severity { get; set; } = "Warning"; // Warning, Error
}

public class ExecutedOperation : IEntityWithId
{
    public Guid Id { get; set; }
    public Guid VesselVisitExecutionId { get; set; }
    public string? PlannedOperationId { get; set; } // Reference to the planned operation
    public string OperationType { get; set; } = string.Empty; // LOAD or UNLOAD
    public string? ContainerId { get; set; } // Container ID from cargo manifest
    public string? ContainerType { get; set; } // Container type
    public int? WeightKg { get; set; } // Container weight
    public int? Bay { get; set; }
    public int? Row { get; set; }
    public int? Tier { get; set; }
    public DateTimeOffset? PlannedStartTime { get; set; }
    public DateTimeOffset? PlannedEndTime { get; set; }
    public DateTimeOffset? ActualStartTime { get; set; }
    public DateTimeOffset? ActualEndTime { get; set; }
    public string Status { get; set; } = "planned"; // planned, started, completed, delayed (US 4.1.9)
    public string? CraneId { get; set; }
    public string? StaffId { get; set; }
    public string? StorageAreaId { get; set; }
    public string? ResourcesUsed { get; set; }
    public int? DelayMinutes { get; set; }
    public string? Notes { get; set; }
    public string? ModifiedBy { get; set; } // Operator ID who modified the operation (US 4.1.9)
    public DateTimeOffset? ModifiedAt { get; set; } // Timestamp of modification (US 4.1.9)
}

public class VesselVisitExecution : IEntityWithId
{
    public Guid Id { get; set; }
    public string VveId { get; set; } = string.Empty; // VVE-{sequence} format
    public int VvnId { get; set; } // Reference to Vessel Visit Notification (REQUIRED)
    public string VesselId { get; set; } = string.Empty;
    public string VesselName { get; set; } = string.Empty;
    public DateTimeOffset? PlannedArrival { get; set; } // From VVN (for delay metrics)
    public DateTimeOffset? PlannedDeparture { get; set; } // From VVN (for delay metrics)
    public DateTimeOffset ActualArrival { get; set; }
    public DateTimeOffset? ActualBerthTime { get; set; }
    public DateTimeOffset? ActualUnberthTime { get; set; }
    public DateTimeOffset? ActualPortDeparture { get; set; }
    public DateTimeOffset? ActualDeparture { get; set; }
    public string Berth { get; set; } = string.Empty;
    public DateTimeOffset? BerthTime { get; set; } // US 4.1.8: Time when vessel was berthed
    public string? CraneIds { get; set; }
    public string? StaffIds { get; set; }
    public string CreatedBy { get; set; } = string.Empty; // Display name of the creator
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? LastModifiedAt { get; set; } // US 4.1.8: Timestamp of last modification
    public string Status { get; set; } = "In Progress"; // In Progress, Completed, Cancelled
    public string? Notes { get; set; }
    public List<ExecutedOperation> ExecutedOperations { get; set; } = []; // US 4.1.9: Operations execution tracking
    public List<VesselVisitExecutionAuditEntry> AuditTrail { get; set; } = [];
}

public class VesselVisitExecutionAuditEntry : IEntityWithId
{
    public Guid Id { get; set; }
    public Guid VesselVisitExecutionId { get; set; }
    public string Action { get; set; } = string.Empty;
    public string PerformedBy { get; set; } = string.Empty;
    public DateTimeOffset PerformedAt { get; set; } = DateTimeOffset.UtcNow;
    public string? Details { get; set; }
}

public class PlannedOperation : IEntityWithId
{
    public Guid Id { get; set; }
    public string? TaskId { get; set; }
    public string? VesselId { get; set; }
    public string? VesselName { get; set; }
    public string? DockId { get; set; }
    public string? CraneId { get; set; }
    public string? StaffId { get; set; }
    public string? StorageAreaId { get; set; }
    public DateTimeOffset? StartTime { get; set; }
    public DateTimeOffset? EndTime { get; set; }
    public string? OperationType { get; set; }
    public int? DelayMinutes { get; set; }
    public int? NumCranesUsed { get; set; }
    public bool? IsMultiCrane { get; set; }
}

public class IncidentType : IEntityWithId
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Severity { get; set; } = "Info";
    public string? Description { get; set; }
    public Guid? ParentIncidentTypeId { get; set; }
}

public class Incident : IEntityWithId
{
    public Guid Id { get; set; }
    public Guid IncidentTypeId { get; set; }
    public Guid VesselVisitExecutionId { get; set; }
    public string Summary { get; set; } = string.Empty;
    public string? Impact { get; set; }
    public DateTimeOffset OccurredAt { get; set; } = DateTimeOffset.UtcNow;
    public string? Resolution { get; set; }
}

public class ComplementaryTaskCategory : IEntityWithId
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}

public class ComplementaryTask : IEntityWithId
{
    public Guid Id { get; set; }
    public Guid VesselVisitExecutionId { get; set; }
    public Guid CategoryId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Impact { get; set; }
    public DateTimeOffset StartTime { get; set; }
    public DateTimeOffset? EndTime { get; set; }
    public string? ResourcesUsed { get; set; }
}
