import { validationResult } from 'express-validator';
import {
  listIncidentTypes,
  getIncidentType,
  createIncidentType,
  updateIncidentType,
  updateIncidentTypeByCode,
  deleteIncidentType,
  deleteIncidentTypeByCode
} from '../services/incidentTypeService.js';

export async function getAll(req, res) {
  const items = await listIncidentTypes({
    parentId: req.query.parentId,
    rootsOnly: req.query.rootsOnly,
    severity: req.query.severity,
    q: req.query.q
  });
  res.json(items);
}

export async function getById(req, res) {
  const entity = await getIncidentType(req.params.id);
  if (!entity) return res.status(404).json({ message: 'Incident type not found' });
  res.json(entity);
}

export async function create(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  }

  try {
    const entity = await createIncidentType(req.body);
    res.status(201).json(entity);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to create incident type' });
  }
}

export async function update(req, res) {
  try {
    const entity = await updateIncidentType(req.params.id, req.body);
    if (!entity) return res.status(404).json({ message: 'Incident type not found' });
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update incident type' });
  }
}

export async function remove(req, res) {
  try {
    const deleted = await deleteIncidentType(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Incident type not found' });
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to delete incident type' });
  }
}

export async function updateByCode(req, res) {
  try {
    const entity = await updateIncidentTypeByCode(req.params.code, req.body);
    if (!entity) return res.status(404).json({ message: 'Incident type not found' });
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update incident type' });
  }
}

export async function removeByCode(req, res) {
  try {
    const deleted = await deleteIncidentTypeByCode(req.params.code);
    if (!deleted) return res.status(404).json({ message: 'Incident type not found' });
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to delete incident type' });
  }
}
