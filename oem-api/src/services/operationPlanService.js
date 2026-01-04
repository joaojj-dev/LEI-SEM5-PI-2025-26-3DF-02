import { v4 as uuid } from 'uuid';
import { operationPlanRepository } from '../repositories/operationPlanRepository.js';
import { computeSchedule } from './planningService.js';

function planDate(plan) {
  const opStart = (plan.operations || [])
    .filter(op => op.startTime)
    .map(op => new Date(op.startTime))
    .filter(d => !Number.isNaN(d.getTime()))
    .sort((a, b) => a.getTime() - b.getTime())[0];
  if (opStart) return opStart;

  const target = new Date(plan.targetDate);
  if (!Number.isNaN(target.getTime())) return target;
  return plan.generatedAt ? new Date(plan.generatedAt) : new Date();
}

export async function listPlans(filters) {
  const plans = (await operationPlanRepository.findAll()).map(p => p.toJSON());
  const { from, to, vesselId } = filters || {};
  const fromDate = from ? new Date(from) : null;
  const toDate = to ? new Date(to) : null;
  const vesselTerm = vesselId ? String(vesselId).trim().toLowerCase() : null;

  return plans
    .filter(p => {
      const date = planDate(p);
      if (fromDate && date < fromDate) return false;
      if (toDate && date > toDate) return false;
      if (vesselTerm) {
        const matches = (p.operations || []).some(op => {
          const vessel = (op.vesselId || op.vesselName || '').toString().toLowerCase();
          return vessel.includes(vesselTerm);
        });
        if (!matches) return false;
      }
      return true;
    })
    .sort((a, b) => planDate(b) - planDate(a) || a.planName.localeCompare(b.planName));
}

export async function getPlan(id) {
  const plan = await operationPlanRepository.findById(id);
  return plan ? plan.toJSON() : null;
}

export async function createPlan(payload) {
  const operations = (payload.operations || []).map(op => ({
    _id: op.id || uuid(),
    taskId: op.taskId,
    notificationId: op.notificationId,
    vesselId: op.vesselId,
    vesselName: op.vesselName,
    dockId: op.dockId,
    craneId: op.craneId,
    staffId: op.staffId,
    storageAreaId: op.storageAreaId,
    startTime: op.startTime,
    endTime: op.endTime,
    operationType: op.operationType,
    delayMinutes: op.delayMinutes,
    numCranesUsed: op.numCranesUsed,
    isMultiCrane: op.isMultiCrane
  }));

  const plan = await operationPlanRepository.create({
    planName: payload.planName.trim(),
    planningRunId: payload.planningRunId || '',
    generatedAt: payload.generatedAt || new Date(),
    algorithmUsed: payload.algorithmUsed || payload.strategyUsed || '',
    targetDate: payload.targetDate,
    createdBy: payload.createdBy || '',
    createdAt: payload.createdAt || new Date(),
    status: payload.status || 'Draft',
    notes: payload.notes,
    operations
  });
  return plan.toJSON();
}

export async function updatePlan(id, payload) {
  const plan = await operationPlanRepository.findById(id);
  if (!plan) return null;

  const changedFields = [];
  const oldValues = [];
  const newValues = [];

  if (payload.planName && payload.planName.trim() !== plan.planName) {
    changedFields.push('PlanName');
    oldValues.push(plan.planName);
    newValues.push(payload.planName.trim());
    plan.planName = payload.planName.trim();
  }

  if (payload.status && payload.status !== plan.status) {
    changedFields.push('Status');
    oldValues.push(plan.status);
    newValues.push(payload.status);
    plan.status = payload.status;
  }

  if (payload.notes !== undefined && payload.notes !== plan.notes) {
    changedFields.push('Notes');
    oldValues.push(plan.notes || '');
    newValues.push(payload.notes || '');
    plan.notes = payload.notes;
  }

  if (payload.operations) {
    changedFields.push('Operations');
    oldValues.push(`${plan.operations?.length || 0} operations`);
    newValues.push(`${payload.operations.length} operations`);
    plan.operations = payload.operations.map(op => ({
      _id: op.id || uuid(),
      taskId: op.taskId,
      notificationId: op.notificationId,
      vesselId: op.vesselId,
      vesselName: op.vesselName,
      dockId: op.dockId,
      craneId: op.craneId,
      staffId: op.staffId,
      storageAreaId: op.storageAreaId,
      startTime: op.startTime,
      endTime: op.endTime,
      operationType: op.operationType,
      delayMinutes: op.delayMinutes,
      numCranesUsed: op.numCranesUsed,
      isMultiCrane: op.isMultiCrane
    }));
  }

  const author = payload.modifiedBy || 'Unknown';
  plan.lastModifiedBy = author;
  plan.lastModifiedAt = new Date();
  plan.lastModificationReason = payload.modificationReason;

  plan.changeHistory.push({
    _id: uuid(),
    operationPlanId: plan.id,
    changedAt: new Date(),
    changedBy: author,
    changeReason: payload.modificationReason,
    fieldsChanged: changedFields.join(', '),
    oldValues: oldValues.join(' | '),
    newValues: newValues.join(' | ')
  });

  await plan.save();
  return plan.toJSON();
}

export async function deletePlan(id) {
  return operationPlanRepository.delete(id);
}

export async function deletePlansByDate(targetDate) {
  return operationPlanRepository.deleteByTargetDate(targetDate);
}

export async function deletePlansByVvn(vvnId) {
  const notificationId = String(vvnId);
  const plans = await operationPlanRepository.findByNotificationId(notificationId);
  if (!plans.length) {
    return { deletedCount: 0, planIds: [] };
  }

  const result = await operationPlanRepository.deleteByNotificationId(notificationId);
  return {
    deletedCount: result?.deletedCount ?? plans.length,
    planIds: plans.map(plan => String(plan._id))
  };
}

export async function regeneratePlans(req, payload) {
  const { targetDate, algorithm = 'auto', timeLimitSeconds, geneticParameters, createdBy } = payload || {};
  if (!targetDate) {
    throw new Error('targetDate is required');
  }

  const deleteResult = await deletePlansByDate(targetDate);

  const planningRequest = {
    targetDate: new Date(targetDate).toISOString().slice(0, 10),
    algorithm,
    timeLimitSeconds,
    geneticParameters
  };

  const planningResult = await computeSchedule(req, planningRequest);
  if (!planningResult?.schedule || !planningResult.schedule.length) {
    return {
      message: 'No operations to schedule for this date',
      deletedCount: deleteResult?.deletedCount || 0,
      plan: null
    };
  }

  const operations = planningResult.schedule.map(t => ({
    _id: uuid(),
    taskId: t.taskId ?? t.TaskId ?? t.task_id,
    notificationId: t.notificationId ?? t.NotificationId ?? t.notification_id,
    vesselId: t.vesselId ?? t.VesselId ?? t.vessel_id,
    vesselName: t.vesselName ?? t.VesselName,
    dockId: t.dockId ?? t.DockId ?? t.dock_id,
    craneId: t.craneId ?? t.CraneId ?? t.crane_id,
    staffId: t.staffId ?? t.StaffId ?? t.staff_id,
    storageAreaId: t.storageAreaId ?? t.StorageAreaId ?? t.storage_area_id,
    startTime: t.startTime ?? t.StartTime ?? t.start_time,
    endTime: t.endTime ?? t.EndTime ?? t.end_time,
    operationType: t.operationType ?? t.OperationType ?? t.operation_type,
    delayMinutes: t.delayMinutes ?? t.DelayMinutes ?? t.delay_minutes,
    numCranesUsed: t.numCranesUsed ?? t.NumCranesUsed ?? t.num_cranes_used,
    isMultiCrane: t.isMultiCrane ?? t.IsMultiCrane ?? t.is_multi_crane
  }));

  const plan = await operationPlanRepository.create({
    planName: `Regenerated Plan - ${targetDate}`,
    planningRunId: planningResult.planId || planningResult.PlanId || uuid(),
    generatedAt: new Date(),
    algorithmUsed: planningResult.algorithm || algorithm,
    targetDate,
    createdBy: createdBy || 'system',
    createdAt: new Date(),
    status: 'Draft',
    notes: planningResult.message || '',
    operations
  });

  return {
    message: `Successfully regenerated plan for ${targetDate}`,
    deletedCount: deleteResult?.deletedCount || 0,
    plan: plan.toJSON()
  };
}
