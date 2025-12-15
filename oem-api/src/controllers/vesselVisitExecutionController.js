import { validationResult } from 'express-validator';
import {
  listVves,
  getVve,
  createVve,
  updateVve,
  deleteVve,
  completeVve
} from '../services/vesselVisitExecutionService.js';

export async function getAll(req, res) {
  const vvEs = await listVves({
    from: req.query.from,
    to: req.query.to,
    vessel: req.query.vessel,
    status: req.query.status
  });
  res.json(vvEs);
}

export async function getById(req, res) {
  const vve = await getVve(req.params.id);
  if (!vve) return res.status(404).json({ message: 'Vessel visit execution not found' });
  res.json(vve);
}

export async function create(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  }

  try {
    const vve = await createVve(req, req.body);
    res.status(201).json(vve);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to create VVE' });
  }
}

export async function update(req, res) {
  try {
    const vve = await updateVve(req.params.id, req.body, req.user);
    if (!vve) return res.status(404).json({ message: 'Vessel visit execution not found' });
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update VVE' });
  }
}

export async function remove(req, res) {
  try {
    const deleted = await deleteVve(req.params.id, req.user);
    if (!deleted) return res.status(404).json({ message: 'Vessel visit execution not found' });
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to delete VVE' });
  }
}

export async function complete(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  }

  try {
    const vve = await completeVve(req.params.id, req.body, req.user);
    if (!vve) return res.status(404).json({ message: 'Vessel visit execution not found' });
    res.json(vve);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to complete VVE' });
  }
}
