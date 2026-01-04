import { OperationPlan } from '../models/operationPlan.js';

export const operationPlanRepository = {
  findAll() {
    return OperationPlan.find();
  },
  findById(id) {
    return OperationPlan.findById(id);
  },
  create(data) {
    return OperationPlan.create(data);
  },
  save(doc) {
    return doc.save();
  },
  findByNotificationId(notificationId) {
    return OperationPlan.find({ 'operations.notificationId': notificationId });
  },
  deleteByNotificationId(notificationId) {
    return OperationPlan.deleteMany({ 'operations.notificationId': notificationId });
  },
  delete(id) {
    return OperationPlan.findByIdAndDelete(id);
  },
  deleteByTargetDate(targetDate) {
    return OperationPlan.deleteMany({ targetDate });
  }
};
