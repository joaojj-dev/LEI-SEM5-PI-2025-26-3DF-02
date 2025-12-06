using OEM.Backend.Models;

namespace OEM.Backend.Services;

public interface IOperationPlanValidationService
{
    List<ValidationWarning> ValidateUpdate(OperationPlan plan, IEnumerable<OperationPlan> allPlans);
}

public class OperationPlanValidationService : IOperationPlanValidationService
{
    public List<ValidationWarning> ValidateUpdate(OperationPlan plan, IEnumerable<OperationPlan> allPlans)
    {
        var warnings = new List<ValidationWarning>();

        // Validate operation times
        foreach (var op in plan.Operations)
        {
            if (op.StartTime.HasValue && op.EndTime.HasValue && op.StartTime >= op.EndTime)
            {
                warnings.Add(new ValidationWarning
                {
                    Field = $"Operation {op.Id}",
                    Message = "Start time must be before end time",
                    Severity = "Error"
                });
            }
        }

        // Check for resource conflicts with other plans
        var otherPlans = allPlans.Where(p => p.Id != plan.Id && p.Status != "Cancelled").ToList();

        foreach (var op in plan.Operations)
        {
            if (!op.StartTime.HasValue || !op.EndTime.HasValue) continue;

            // Check crane conflicts
            if (!string.IsNullOrWhiteSpace(op.CraneId))
            {
                var craneConflicts = FindResourceConflicts(op, otherPlans,
                    o => o.CraneId == op.CraneId, "Crane");
                warnings.AddRange(craneConflicts);
            }

            // Check dock conflicts
            if (!string.IsNullOrWhiteSpace(op.DockId))
            {
                var dockConflicts = FindResourceConflicts(op, otherPlans,
                    o => o.DockId == op.DockId, "Dock");
                warnings.AddRange(dockConflicts);
            }

            // Check staff conflicts
            if (!string.IsNullOrWhiteSpace(op.StaffId))
            {
                var staffConflicts = FindResourceConflicts(op, otherPlans,
                    o => o.StaffId == op.StaffId, "Staff");
                warnings.AddRange(staffConflicts);
            }

            // Check vessel double-booking
            if (!string.IsNullOrWhiteSpace(op.VesselId))
            {
                var vesselConflicts = FindResourceConflicts(op, otherPlans,
                    o => o.VesselId == op.VesselId, "Vessel");
                warnings.AddRange(vesselConflicts);
            }
        }

        return warnings;
    }

    private List<ValidationWarning> FindResourceConflicts(
        PlannedOperation operation,
        List<OperationPlan> otherPlans,
        Func<PlannedOperation, bool> resourceMatcher,
        string resourceType)
    {
        var warnings = new List<ValidationWarning>();

        foreach (var otherPlan in otherPlans)
        {
            foreach (var otherOp in otherPlan.Operations)
            {
                if (!otherOp.StartTime.HasValue || !otherOp.EndTime.HasValue) continue;
                if (!resourceMatcher(otherOp)) continue;

                // Check time overlap
                if (TimePeriodsOverlap(
                    operation.StartTime!.Value, operation.EndTime!.Value,
                    otherOp.StartTime.Value, otherOp.EndTime.Value))
                {
                    warnings.Add(new ValidationWarning
                    {
                        Field = $"Operation {operation.Id}",
                        Message = $"{resourceType} conflict detected with operation in plan '{otherPlan.PlanName}' " +
                                  $"(Vessel: {otherOp.VesselName ?? otherOp.VesselId}) " +
                                  $"from {otherOp.StartTime:g} to {otherOp.EndTime:g}",
                        Severity = "Warning"
                    });
                }
            }
        }

        return warnings;
    }

    private bool TimePeriodsOverlap(DateTimeOffset start1, DateTimeOffset end1,
        DateTimeOffset start2, DateTimeOffset end2)
    {
        return start1 < end2 && start2 < end1;
    }
}

