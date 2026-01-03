import { complementaryTaskRepository } from '../repositories/complementaryTaskRepository.js';

export async function listComplementaryTasks(filters) {
  const query = {};
  
  if (filters.vesselVisitId) {
    query.vesselVisitId = filters.vesselVisitId;
  }
  
  if (filters.responsibleTeam) {
    query.responsibleTeam = { $regex: filters.responsibleTeam, $options: 'i' };
  }
  
  if (filters.startDate || filters.endDate) {
    query.startTime = {};
    if (filters.startDate) {
      query.startTime.$gte = new Date(filters.startDate);
    }
    if (filters.endDate) {
      query.startTime.$lte = new Date(filters.endDate);
    }
  }

  const items = await complementaryTaskRepository.findAll(query);
  return items.map(i => i.toJSON());
}

export async function getComplementaryTask(id) {
  const entity = await complementaryTaskRepository.findById(id);
  return entity ? entity.toJSON() : null;
}

export async function createComplementaryTask(payload) {
  if (!payload.categoryId || !payload.vesselVisitId || !payload.responsibleTeam || !payload.startTime) {
    throw new Error('Missing required fields: categoryId, vesselVisitId, responsibleTeam, startTime');
  }

  const entity = await complementaryTaskRepository.create({
    categoryId: payload.categoryId,
    vesselVisitId: payload.vesselVisitId,
    responsibleTeam: payload.responsibleTeam,
    startTime: new Date(payload.startTime),
    endTime: payload.endTime ? new Date(payload.endTime) : undefined,
    status: 'Planned',
    isSuspending: !!payload.isSuspending
  });
  return entity.toJSON();
}

export async function updateComplementaryTask(id, payload) {
  const existing = await complementaryTaskRepository.findById(id);
  if (!existing) return null;

  const updateData = { ...payload };
  if (payload.startTime) updateData.startTime = new Date(payload.startTime);
  if (payload.endTime) updateData.endTime = new Date(payload.endTime);
  
  // Validate time consistency
  const newStart = updateData.startTime ? new Date(updateData.startTime) : new Date(existing.startTime);
  const newEnd = updateData.endTime ? new Date(updateData.endTime) : (existing.endTime ? new Date(existing.endTime) : null);
  
  if (newEnd && newEnd < newStart) {
    throw new Error('End time cannot be before start time');
  }
  
  // Prevent status update via generic update if needed, but for simplicity allow it or rely on specific actions
  
  const updated = await complementaryTaskRepository.update(id, updateData);
  return updated.toJSON();
}

export async function deleteComplementaryTask(id) {
  return complementaryTaskRepository.delete(id);
}

export async function startTask(id) {
  const task = await complementaryTaskRepository.findById(id);
  if (!task) throw new Error('Task not found');
  if (task.status !== 'Planned') throw new Error('Only planned tasks can be started');

  if (new Date() < new Date(task.startTime)) {
    throw new Error('Cannot start task before its scheduled start time');
  }

  return (await complementaryTaskRepository.update(id, { status: 'Ongoing' })).toJSON();
}

export async function completeTask(id) {
  const task = await complementaryTaskRepository.findById(id);
  if (!task) throw new Error('Task not found');
  if (task.status !== 'Ongoing') throw new Error('Only ongoing tasks can be completed');

  const now = new Date();
  if (now < new Date(task.startTime)) {
    throw new Error('Cannot complete task before its start time');
  }

  return (await complementaryTaskRepository.update(id, { status: 'Completed', endTime: now })).toJSON();
}

export async function cancelTask(id) {
  const task = await complementaryTaskRepository.findById(id);
  if (!task) throw new Error('Task not found');
  if (task.status === 'Completed' || task.status === 'Cancelled') throw new Error('Cannot cancel completed or cancelled tasks');

  return (await complementaryTaskRepository.update(id, { status: 'Cancelled' })).toJSON();
}
