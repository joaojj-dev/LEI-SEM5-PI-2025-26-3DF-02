import { incidentTypeRepository } from '../repositories/incidentTypeRepository.js';

export async function listIncidentTypes(filters) {
  const items = (await incidentTypeRepository.findAll()).map(i => i.toJSON());
  if (filters?.rootsOnly === 'true') {
    return items.filter(t => !t.parentIncidentTypeId);
  }
  if (filters?.parentId) {
    return items.filter(t => t.parentIncidentTypeId === filters.parentId);
  }
  return items;
}

export async function getIncidentType(id) {
  const entity = await incidentTypeRepository.findById(id);
  return entity ? entity.toJSON() : null;
}

export async function createIncidentType(payload) {
  const duplicate = await incidentTypeRepository.findByCode(payload.code.trim());
  if (duplicate) {
    throw new Error('Code must be unique.');
  }

  if (payload.parentIncidentTypeId) {
    const parent = await incidentTypeRepository.findById(payload.parentIncidentTypeId);
    if (!parent) {
      throw new Error('Parent incident type not found.');
    }
  }

  const entity = await incidentTypeRepository.create({
    code: payload.code.trim(),
    name: payload.name.trim(),
    severity: payload.severity.trim(),
    description: payload.description,
    parentIncidentTypeId: payload.parentIncidentTypeId || null
  });
  return entity.toJSON();
}

export async function updateIncidentType(id, payload) {
  const entity = await incidentTypeRepository.findById(id);
  if (!entity) return null;

  if (payload.code && payload.code.trim() !== entity.code) {
    throw new Error('Code cannot be changed once created.');
  }

  if (payload.parentIncidentTypeId === id) {
    throw new Error('Incident type cannot be its own parent.');
  }

  if (payload.parentIncidentTypeId) {
    const parent = await incidentTypeRepository.findById(payload.parentIncidentTypeId);
    if (!parent) {
      throw new Error('Parent incident type not found.');
    }
    await ensureNoCycle(id, payload.parentIncidentTypeId);
  }

  if (payload.code) {
    const duplicate = await incidentTypeRepository.findByCode(payload.code.trim());
    if (duplicate && duplicate.id !== id) {
      throw new Error('Code must be unique.');
    }
    entity.code = payload.code.trim();
  }

  if (payload.name) entity.name = payload.name.trim();
  if (payload.severity) entity.severity = payload.severity.trim();
  if (payload.description !== undefined) entity.description = payload.description;
  if (payload.parentIncidentTypeId !== undefined) entity.parentIncidentTypeId = payload.parentIncidentTypeId;

  await incidentTypeRepository.save(entity);
  return entity.toJSON();
}

export async function deleteIncidentType(id) {
  const all = (await incidentTypeRepository.findAll()).map(i => i.toJSON());
  const hasChildren = all.some(t => t.parentIncidentTypeId === id);
  if (hasChildren) {
    throw new Error('Cannot delete an incident type that has child types. Reassign or delete children first.');
  }
  return incidentTypeRepository.delete(id);
}

async function ensureNoCycle(id, newParentId) {
  // walk up the ancestors from newParentId to ensure we never reach the current id
  let cursor = newParentId;
  while (cursor) {
    if (cursor === id) {
      throw new Error('Invalid hierarchy: selected parent would create a cycle.');
    }
    const parent = await incidentTypeRepository.findById(cursor);
    cursor = parent?.parentIncidentTypeId || null;
  }
}
