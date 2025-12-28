import { incidentTypeRepository } from '../repositories/incidentTypeRepository.js';

export async function listIncidentTypes(filters) {
  const items = (await incidentTypeRepository.findAll()).map(i => i.toJSON());
  let result = items;

  if (filters?.rootsOnly === 'true') {
    result = result.filter(t => !t.parentIncidentTypeId);
  } else if (filters?.parentId) {
    result = result.filter(t => t.parentIncidentTypeId === filters.parentId);
  }

  if (filters?.severity) {
    result = result.filter(t => (t.severity || '').toLowerCase() === filters.severity.toLowerCase());
  }

  if (filters?.q) {
    const term = filters.q.toLowerCase();
    result = result.filter(t =>
      (t.code || '').toLowerCase().includes(term) ||
      (t.name || '').toLowerCase().includes(term) ||
      (t.description || '').toLowerCase().includes(term)
    );
  }

  return result;
}

export async function getIncidentType(id) {
  const entity = await incidentTypeRepository.findById(id);
  return entity ? entity.toJSON() : null;
}

export async function createIncidentType(payload) {
  validateRequiredFields(payload);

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

  if (payload.name !== undefined && !payload.name.trim()) {
    throw new Error('Name is required.');
  }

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
  if (payload.severity) {
    ensureSeverityAllowed(payload.severity);
    entity.severity = payload.severity.trim();
  }
  if (payload.description !== undefined) entity.description = payload.description;
  if (payload.parentIncidentTypeId !== undefined) entity.parentIncidentTypeId = payload.parentIncidentTypeId;

  await incidentTypeRepository.save(entity);
  return entity.toJSON();
}

export async function updateIncidentTypeByCode(code, payload) {
  const entity = await incidentTypeRepository.findByCode(code);
  if (!entity) return null;
  return updateIncidentType(entity.id, payload);
}

export async function deleteIncidentType(id) {
  const all = (await incidentTypeRepository.findAll()).map(i => i.toJSON());
  const hasChildren = all.some(t => t.parentIncidentTypeId === id);
  if (hasChildren) {
    throw new Error('Cannot delete an incident type that has child types. Reassign or delete children first.');
  }
  return incidentTypeRepository.delete(id);
}

export async function deleteIncidentTypeByCode(code) {
  const entity = await incidentTypeRepository.findByCode(code);
  if (!entity) return null;
  return deleteIncidentType(entity.id);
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

function ensureSeverityAllowed(severity) {
  const allowed = ['Minor', 'Major', 'Critical'];
  if (!allowed.includes(severity)) {
    throw new Error('Severity must be one of Minor, Major, or Critical.');
  }
}

function validateRequiredFields(payload) {
  if (!payload.code || !payload.code.trim()) {
    throw new Error('Code is required.');
  }
  if (!payload.name || !payload.name.trim()) {
    throw new Error('Name is required.');
  }
  if (!payload.severity || !payload.severity.trim()) {
    throw new Error('Severity is required.');
  }
  ensureSeverityAllowed(payload.severity.trim());
}
