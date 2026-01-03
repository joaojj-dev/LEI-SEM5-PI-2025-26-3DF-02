import { ComplementaryTask } from '../models/complementaryTask.js';

export const complementaryTaskRepository = {
  findAll(filter = {}) {
    return ComplementaryTask.find(filter).sort({ startTime: 1 });
  },
  findById(id) {
    return ComplementaryTask.findById(id);
  },
  findByVesselVisitId(vesselVisitId) {
    return ComplementaryTask.find({ vesselVisitId }).sort({ startTime: 1 });
  },
  create(data) {
    return ComplementaryTask.create(data);
  },
  update(id, data) {
    return ComplementaryTask.findByIdAndUpdate(id, data, { new: true });
  },
  delete(id) {
    return ComplementaryTask.findByIdAndDelete(id);
  }
};

