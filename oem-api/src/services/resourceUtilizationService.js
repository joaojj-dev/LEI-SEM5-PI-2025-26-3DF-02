import { OperationPlan } from '../models/operationPlan.js';

export async function getResourceUtilization(filters) {
  const { fromDate, toDate, resourceType, resourceId } = filters;
  const query = {
    targetDate: { $gte: fromDate, $lte: toDate },
    status: { $nin: ['Draft', 'Cancelled'] }
  };
  const plans = await OperationPlan.find(query).lean();
  const resourceMap = new Map();
  for (const plan of plans) {
    if (!plan.operations || plan.operations.length === 0) continue;
    for (const operation of plan.operations) {
      const resources = [];
      if (operation.craneId) resources.push({ type: 'crane', id: operation.craneId, name: 'Crane ' + operation.craneId });
      if (operation.dockId) resources.push({ type: 'dock', id: operation.dockId, name: 'Dock ' + operation.dockId });
      if (operation.staffId) resources.push({ type: 'staff', id: operation.staffId, name: 'Staff ' + operation.staffId });
      if (operation.storageAreaId) resources.push({ type: 'storage', id: operation.storageAreaId, name: 'Storage ' + operation.storageAreaId });
      let durationMinutes = 0;
      if (operation.startTime && operation.endTime) {
        const start = new Date(operation.startTime);
        const end = new Date(operation.endTime);
        durationMinutes = (end - start) / (1000 * 60);
      }
      for (const resource of resources) {
        if (resourceType && resource.type !== resourceType) continue;
        if (resourceId && resource.id !== resourceId) continue;
        const key = resource.type + ':' + resource.id;
        if (!resourceMap.has(key)) {
          resourceMap.set(key, {
            resourceType: resource.type,
            resourceId: resource.id,
            resourceName: resource.name,
            totalAllocatedMinutes: 0,
            totalAllocatedHours: 0,
            numberOfOperations: 0,
            operations: []
          });
        }
        const stats = resourceMap.get(key);
        stats.totalAllocatedMinutes += durationMinutes;
        stats.numberOfOperations += 1;
        stats.operations.push({
          operationId: operation._id || operation.id,
          planId: plan._id,
          planName: plan.planName,
          vesselName: operation.vesselName,
          operationType: operation.operationType,
          startTime: operation.startTime,
          endTime: operation.endTime,
          durationMinutes: durationMinutes
        });
      }
    }
  }
  const result = Array.from(resourceMap.values()).map(stats => {
    stats.totalAllocatedHours = parseFloat((stats.totalAllocatedMinutes / 60).toFixed(2));
    return stats;
  });
  result.sort((a, b) => b.totalAllocatedMinutes - a.totalAllocatedMinutes);
  return result;
}
