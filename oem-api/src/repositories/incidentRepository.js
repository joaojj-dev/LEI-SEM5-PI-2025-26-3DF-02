import { Incident } from '../models/incident.js';

export const incidentRepository = {
  findAll(filter = {}) {
    return Incident.find(filter).sort({ startTime: -1 });
  },
  findById(id) {
    return Incident.findById(id);
  },
  create(data) {
    return Incident.create(data);
  },
  update(id, data) {
    return Incident.findByIdAndUpdate(id, data, { new: true });
  },
  delete(id) {
    return Incident.findByIdAndDelete(id);
  }
};
