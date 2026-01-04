import {
  listIncidents,
  getIncident,
  createIncident,
  updateIncident,
  deleteIncident
} from '../services/incidentService.js';

export async function getAll(req, res) {
  try {
    const items = await listIncidents(req.query);
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Failed to list incidents', error: err.message });
  }
}

export async function getById(req, res) {
  try {
    const entity = await getIncident(req.params.id);
    if (!entity) return res.status(404).json({ message: 'Incident not found' });
    res.json(entity);
  } catch (err) {
    res.status(500).json({ message: 'Failed to get incident', error: err.message });
  }
}

export async function create(req, res) {
  try {
    const entity = await createIncident(req.body);
    res.status(201).json(entity);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to create incident' });
  }
}

export async function update(req, res) {
  try {
    const entity = await updateIncident(req.params.id, req.body);
    if (!entity) return res.status(404).json({ message: 'Incident not found' });
    res.json(entity);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update incident' });
  }
}

export async function remove(req, res) {
  try {
    const result = await deleteIncident(req.params.id);
    if (!result) return res.status(404).json({ message: 'Incident not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete incident', error: err.message });
  }
}
