import { IncidentType } from '../models/incidentType.js';

export const incidentTypeRepository = {
  findAll() {
    return IncidentType.find().sort({ name: 1 });
  },
  findById(id) {
    return IncidentType.findById(id);
  },
  findByCode(code) {
    return IncidentType.findOne({ code: new RegExp(`^${code}$`, 'i') });
  },
  create(data) {
    return IncidentType.create(data);
  },
  save(doc) {
    return doc.save();
  },
  delete(id) {
    return IncidentType.findByIdAndDelete(id);
  }
};
