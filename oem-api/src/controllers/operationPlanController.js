import { validationResult } from 'express-validator';
import { v4 as uuid } from 'uuid';
import {
  listPlans,
  getPlan,
  createPlan,
  updatePlan,
  deletePlan,
  deletePlansByDate,
  deletePlansByVvn,
  regeneratePlans
} from '../services/operationPlanService.js';

export async function getAll(req, res) {
  const plans = await listPlans({
    from: req.query.from,
    to: req.query.to,
    vesselId: req.query.vesselId
  });
  res.json(plans);
}

export async function getById(req, res) {
  const plan = await getPlan(req.params.id);
  if (!plan) return res.status(404).json({ message: 'Operation plan not found' });
  res.json(plan);
}

export async function create(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  }

  const plan = await createPlan(req.body);
  res.status(201).json(plan);
}

export async function update(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  }

  const plan = await updatePlan(req.params.id, req.body);
  if (!plan) return res.status(404).json({ message: 'Operation plan not found' });

  res.json({
    message: 'Plan updated successfully',
    warnings: [],
    plan
  });
}

export async function remove(req, res) {
  const deleted = await deletePlan(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Operation plan not found' });
  res.status(204).send();
}

export async function removeByDate(req, res) {
  const result = await deletePlansByDate(req.params.targetDate);
  res.json({ message: `Deleted ${result.deletedCount} plan(s) for ${req.params.targetDate}`, deletedCount: result.deletedCount });
}

export async function removeByVvn(req, res) {
  const { vvnId } = req.params;
  const result = await deletePlansByVvn(vvnId);
  const deletedCount = result.deletedCount || 0;
  const message = deletedCount
    ? `Deleted ${deletedCount} plan(s) containing VVN ${vvnId}`
    : `No plans found for VVN ${vvnId}`;
  res.json({ message, deletedCount, planIds: result.planIds || [] });
}

export async function regenerate(req, res) {
  try {
    const result = await regeneratePlans(req, req.body);
    res.json(result);
  } catch (err) {
    const status = err.response?.status || 500;
    res.status(status).json({ message: err.message || 'Failed to regenerate operation plans', error: err.response?.data || err.message });
  }
}
