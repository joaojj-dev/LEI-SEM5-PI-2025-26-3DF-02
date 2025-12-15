import { VesselVisitExecution } from '../models/vesselVisitExecution.js';

export const vesselVisitExecutionRepository = {
  findAll() {
    return VesselVisitExecution.find();
  },
  findById(id) {
    return VesselVisitExecution.findById(id);
  },
  findByVvnId(vvnId) {
    return VesselVisitExecution.findOne({ vvnId });
  },
  create(data) {
    return VesselVisitExecution.create(data);
  },
  save(doc) {
    return doc.save();
  },
  delete(id) {
    return VesselVisitExecution.findByIdAndDelete(id);
  }
};
