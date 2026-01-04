import { incidentRepository } from '../repositories/incidentRepository.js';
import { incidentTypeRepository } from '../repositories/incidentTypeRepository.js';

function buildDateRange(start, end) {
  if (!start && !end) return undefined;
  const range = {};
  if (start) {
    const startDate = new Date(start);
    if (!Number.isNaN(startDate.getTime())) {
      range.$gte = startDate;
    }
  }
  if (end) {
    const endDate = new Date(end);
    if (!Number.isNaN(endDate.getTime())) {
      endDate.setHours(23, 59, 59, 999);
      range.$lte = endDate;
    }
  }
  return Object.keys(range).length ? range : undefined;
}

export async function listIncidents(filters) {
  const query = {};

  if (filters?.vesselId) {
    query.vesselId = { $regex: String(filters.vesselId).trim(), $options: 'i' };
  }

  if (filters?.severity) {
    query.severity = new RegExp(`^${String(filters.severity).trim()}$`, 'i');
  }

  if (filters?.active !== undefined) {
    const active = String(filters.active).toLowerCase() === 'true';
    query.endTime = active ? { $in: [null, undefined] } : { $ne: null };
  }

  const dateRange = buildDateRange(filters?.start, filters?.end);
  if (dateRange) {
    query.startTime = dateRange;
  }

  const items = await incidentRepository.findAll(query);
  return items.map(i => i.toJSON());
}

export async function getIncident(id) {
  const entity = await incidentRepository.findById(id);
  return entity ? entity.toJSON() : null;
}

export async function createIncident(payload) {
  if (!payload?.incidentTypeId || !payload?.startTime || !payload?.severity || !payload?.description || !payload?.responsibleUserId) {
    throw new Error('Missing required fields: incidentTypeId, startTime, severity, description, responsibleUserId');
  }

  const type = await incidentTypeRepository.findById(payload.incidentTypeId);
  if (!type) {
    throw new Error('Incident type not found');
  }

  const startTime = new Date(payload.startTime);
  if (Number.isNaN(startTime.getTime())) {
    throw new Error('Invalid startTime');
  }

  const endTime = payload.endTime ? new Date(payload.endTime) : undefined;
  if (endTime && Number.isNaN(endTime.getTime())) {
    throw new Error('Invalid endTime');
  }

  if (endTime && endTime < startTime) {
    throw new Error('End time cannot be before start time');
  }

  const typeJson = type.toJSON();

  const entity = await incidentRepository.create({
    incidentTypeId: payload.incidentTypeId,
    incidentType: {
      id: typeJson.id,
      code: typeJson.code,
      name: typeJson.name,
      description: typeJson.description,
      severity: typeJson.severity
    },
    startTime,
    endTime,
    severity: payload.severity,
    description: payload.description,
    responsibleUserId: payload.responsibleUserId,
    affectedVveIds: Array.isArray(payload.affectedVveIds) ? payload.affectedVveIds.map(String) : [],
    vesselId: payload.vesselId ? String(payload.vesselId) : undefined
  });

  return entity.toJSON();
}

export async function updateIncident(id, payload) {
  const existing = await incidentRepository.findById(id);
  if (!existing) return null;

  const updateData = {};
  if (payload.severity) updateData.severity = payload.severity;
  if (payload.description !== undefined) updateData.description = payload.description;
  if (payload.affectedVveIds) {
    updateData.affectedVveIds = Array.isArray(payload.affectedVveIds)
      ? payload.affectedVveIds.map(String)
      : [];
  }

  if (payload.endTime !== undefined) {
    const endTime = payload.endTime ? new Date(payload.endTime) : null;
    if (endTime && Number.isNaN(endTime.getTime())) {
      throw new Error('Invalid endTime');
    }
    if (endTime && endTime < new Date(existing.startTime)) {
      throw new Error('End time cannot be before start time');
    }
    updateData.endTime = endTime;
  }

  const updated = await incidentRepository.update(id, updateData);
  return updated ? updated.toJSON() : null;
}

export async function deleteIncident(id) {
  return incidentRepository.delete(id);
}
