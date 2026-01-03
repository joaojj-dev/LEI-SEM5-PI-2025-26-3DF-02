import {
  listComplementaryTasks,
  getComplementaryTask,
  createComplementaryTask,
  updateComplementaryTask,
  deleteComplementaryTask,
  startTask,
  completeTask,
  cancelTask
} from '../services/complementaryTaskService.js';

export async function getAll(req, res) {
  try {
    const items = await listComplementaryTasks(req.query);
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Failed to list tasks', error: err.message });
  }
}

export async function getById(req, res) {
  try {
    const entity = await getComplementaryTask(req.params.id);
    if (!entity) return res.status(404).json({ message: 'Task not found' });
    res.json(entity);
  } catch (err) {
    res.status(500).json({ message: 'Failed to get task', error: err.message });
  }
}

export async function create(req, res) {
  try {
    const entity = await createComplementaryTask(req.body);
    res.status(201).json(entity);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to create task' });
  }
}

export async function update(req, res) {
  try {
    const entity = await updateComplementaryTask(req.params.id, req.body);
    if (!entity) return res.status(404).json({ message: 'Task not found' });
    res.json(entity);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update task' });
  }
}

export async function remove(req, res) {
  try {
    const result = await deleteComplementaryTask(req.params.id);
    if (!result) return res.status(404).json({ message: 'Task not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete task', error: err.message });
  }
}

export async function start(req, res) {
  try {
    const entity = await startTask(req.params.id);
    res.json(entity);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to start task' });
  }
}

export async function complete(req, res) {
  try {
    const entity = await completeTask(req.params.id);
    res.json(entity);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to complete task' });
  }
}

export async function cancel(req, res) {
  try {
    const entity = await cancelTask(req.params.id);
    res.json(entity);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to cancel task' });
  }
}

