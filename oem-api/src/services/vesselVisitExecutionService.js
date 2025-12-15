import { v4 as uuid } from 'uuid';
import { vesselVisitExecutionRepository } from '../repositories/vesselVisitExecutionRepository.js';
import { fetchVvnById } from './vvnService.js';
import { computeSummary } from '../utils/metrics.js';

function isAdmin(user) {
  const roles = user?.roles || user?.realm_access?.roles || user?.resource_access?.account?.roles;
  if (!roles) return false;
  return Array.isArray(roles) && roles.map(r => r.toLowerCase()).includes('admin');
}

function isLogisticsOperator(user) {
  const roles = user?.roles || user?.realm_access?.roles || user?.resource_access?.account?.roles;
  if (!roles) return false;
  if (!Array.isArray(roles)) return false;
  const normalized = roles.map(r => r.toLowerCase().replace(/[_-]/g, ' '));
  return normalized.includes('logistics operator');
}

function parseDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

async function nextVveId() {
  const all = (await vesselVisitExecutionRepository.findAll()).map(v => v.toJSON());
  const maxSeq = all
    .map(v => v.vveId)
    .filter(id => id && id.startsWith('VVE-'))
    .map(id => parseInt(id.slice(4), 10))
    .filter(n => !Number.isNaN(n))
    .reduce((acc, n) => Math.max(acc, n), 0);
  return `VVE-${maxSeq + 1}`;
}

export async function listVves(filters) {
  const vvEs = (await vesselVisitExecutionRepository.findAll()).map(v => v.toJSON());
  const { from, to, vessel, status } = filters || {};
  const fromDate = parseDate(from);
  const toDate = parseDate(to);
  const vesselTerm = vessel ? vessel.toString().toLowerCase() : null;
  const statusTerm = status ? status.toString().toLowerCase() : null;

  return vvEs
    .filter(v => {
      if (fromDate && parseDate(v.actualArrival) < fromDate) return false;
      if (toDate && parseDate(v.actualArrival) > toDate) return false;
      if (vesselTerm) {
        const match = (v.vesselId || '').toLowerCase().includes(vesselTerm) ||
          (v.vesselName || '').toLowerCase().includes(vesselTerm);
        if (!match) return false;
      }
      if (statusTerm && (v.status || '').toLowerCase() !== statusTerm) return false;
      return true;
    })
    .sort((a, b) => (parseDate(b.actualArrival) || 0) - (parseDate(a.actualArrival) || 0))
    .map(v => ({ ...v, ...computeSummary(v) }));
}

export async function getVve(id) {
  const vve = await vesselVisitExecutionRepository.findById(id);
  if (!vve) return null;
  const json = vve.toJSON();
  return { ...json, ...computeSummary(json) };
}

export async function createVve(req, payload) {
  const existing = await vesselVisitExecutionRepository.findByVvnId(payload.vvnId);
  if (existing) {
    throw new Error(`This VVN is already associated with VVE ${existing.vveId}`);
  }

  const planned = await fetchVvnById(req, payload.vvnId);
  const createdBy = req?.user?.name || req?.user?.preferred_username || req?.user?.email || payload.createdBy || 'system';
  const vve = await vesselVisitExecutionRepository.create({
    vveId: await nextVveId(),
    vvnId: payload.vvnId,
    vesselId: payload.vesselId.trim(),
    vesselName: payload.vesselName.trim(),
    plannedArrival: payload.plannedArrival || planned?.estimatedArrival || planned?.EstimatedArrival,
    plannedDeparture: payload.plannedDeparture || planned?.estimatedDeparture || planned?.EstimatedDeparture,
    actualArrival: payload.actualArrival,
    actualBerthTime: payload.actualBerthTime,
    actualUnberthTime: payload.actualUnberthTime,
    actualPortDeparture: payload.actualPortDeparture,
    actualDeparture: payload.actualDeparture || payload.actualPortDeparture,
    berth: payload.berth.trim(),
    berthTime: payload.berthTime,
    craneIds: payload.craneIds,
    staffIds: payload.staffIds,
    createdBy,
    createdAt: new Date(),
    status: 'In Progress',
    notes: payload.notes,
    executedOperations: payload.executedOperations || [],
    auditTrail: []
  });

  return vve.toJSON();
}

export async function updateVve(id, payload, user) {
  const vve = await vesselVisitExecutionRepository.findById(id);
  if (!vve) return null;

  if (vve.status === 'Completed' && !isAdmin(user)) {
    throw new Error('Completed VVEs are read-only. Admin privileges are required for corrections.');
  }

  vve.vesselId = payload.vesselId?.trim() || vve.vesselId;
  vve.vesselName = payload.vesselName?.trim() || vve.vesselName;
  vve.plannedArrival = payload.plannedArrival ?? vve.plannedArrival;
  vve.plannedDeparture = payload.plannedDeparture ?? vve.plannedDeparture;
  vve.actualArrival = payload.actualArrival ?? vve.actualArrival;
  vve.actualBerthTime = payload.actualBerthTime ?? vve.actualBerthTime;
  vve.actualUnberthTime = payload.actualUnberthTime ?? vve.actualUnberthTime;
  vve.actualPortDeparture = payload.actualPortDeparture ?? vve.actualPortDeparture;
  vve.actualDeparture = payload.actualDeparture ?? vve.actualDeparture ?? vve.actualPortDeparture;
  vve.berthTime = payload.berthTime ?? vve.berthTime;
  vve.berth = payload.berth?.trim() || vve.berth;
  vve.craneIds = payload.craneIds ?? vve.craneIds;
  vve.staffIds = payload.staffIds ?? vve.staffIds;
  vve.notes = payload.notes ?? vve.notes;
  if (payload.status) vve.status = payload.status;

  if (payload.executedOperations) {
    const operatorId = user?.sub || user?.name || 'system';
    const now = new Date();
    vve.executedOperations = payload.executedOperations.map(op => ({
      _id: op.id || uuid(),
      vesselVisitExecutionId: vve.id,
      plannedOperationId: op.plannedOperationId,
      operationType: op.operationType,
      containerId: op.containerId,
      containerType: op.containerType,
      weightKg: op.weightKg,
      bay: op.bay,
      row: op.row,
      tier: op.tier,
      plannedStartTime: op.plannedStartTime,
      plannedEndTime: op.plannedEndTime,
      actualStartTime: op.actualStartTime,
      actualEndTime: op.actualEndTime,
      status: op.status,
      craneId: op.craneId,
      staffId: op.staffId,
      storageAreaId: op.storageAreaId,
      resourcesUsed: op.resourcesUsed,
      delayMinutes: op.delayMinutes,
      notes: op.notes,
      modifiedBy: operatorId,
      modifiedAt: now
    }));
  }

  vve.lastModifiedAt = new Date();
  await vesselVisitExecutionRepository.save(vve);
  return vve.toJSON();
}

export async function deleteVve(id, user) {
  const vve = await vesselVisitExecutionRepository.findById(id);
  if (vve?.status === 'Completed' && !isAdmin(user)) {
    throw new Error('Completed VVEs are read-only. Admin privileges are required to delete.');
  }
  return vesselVisitExecutionRepository.delete(id);
}

export async function completeVve(id, payload, user) {
  const vve = await vesselVisitExecutionRepository.findById(id);
  if (!vve) return null;

  if (!isAdmin(user) && !isLogisticsOperator(user)) {
    throw new Error('Only Logistics Operators or Admins can complete a VVE.');
  }

  if (vve.executedOperations && vve.executedOperations.some(op => (op.status || '').toLowerCase() !== 'completed')) {
    throw new Error('All cargo operations must be marked as completed before closing the VVE.');
  }

  const unberthDate = parseDate(payload.actualUnberthTime);
  const departureDate = parseDate(payload.actualPortDeparture);
  if (!unberthDate || !departureDate) {
    throw new Error('Actual unberth time and port departure time are required to complete the VVE.');
  }
  if (departureDate.getTime() < unberthDate.getTime()) {
    throw new Error('Port departure cannot be earlier than unberth time.');
  }

  vve.actualUnberthTime = unberthDate;
  vve.actualPortDeparture = departureDate;
  vve.actualDeparture = payload.actualPortDeparture || vve.actualDeparture;
  vve.status = 'Completed';
  vve.lastModifiedAt = new Date();

  const userId = user?.sub || user?.name || 'system';
  vve.auditTrail.push({
    _id: uuid(),
    vesselVisitExecutionId: vve.id,
    action: 'Completed',
    performedBy: userId,
    performedAt: new Date(),
    details: `ActualUnberthTime set to ${payload.actualUnberthTime}; ActualPortDeparture set to ${payload.actualPortDeparture}`
  });

  await vesselVisitExecutionRepository.save(vve);
  return vve.toJSON();
}
