import mongoose from 'mongoose';
import { v4 as uuid } from 'uuid';

const executedOperationSchema = new mongoose.Schema(
  {
    _id: { type: String, default: uuid },
    vesselVisitExecutionId: String,
    plannedOperationId: String,
    operationType: String,
    containerId: String,
    containerType: String,
    weightKg: Number,
    bay: Number,
    row: Number,
    tier: Number,
    plannedStartTime: Date,
    plannedEndTime: Date,
    actualStartTime: Date,
    actualEndTime: Date,
    status: { type: String, default: 'planned' },
    craneId: String,
    staffId: String,
    storageAreaId: String,
    resourcesUsed: String,
    delayMinutes: Number,
    notes: String,
    modifiedBy: String,
    modifiedAt: Date
  },
  { _id: false }
);

const auditEntrySchema = new mongoose.Schema(
  {
    _id: { type: String, default: uuid },
    vesselVisitExecutionId: String,
    action: String,
    performedBy: String,
    performedAt: { type: Date, default: Date.now },
    details: String
  },
  { _id: false }
);

const vesselVisitExecutionSchema = new mongoose.Schema(
  {
    _id: { type: String, default: uuid },
    vveId: { type: String, required: true },
    vvnId: { type: Number, required: true },
    vesselId: { type: String, required: true },
    vesselName: { type: String, required: true },
    plannedArrival: Date,
    plannedDeparture: Date,
    actualArrival: { type: Date, required: true },
    actualDeparture: { type: Date, required: true },
    actualPortDeparture: Date, // US4.1.11: Actual time vessel exited port limits
    actualBerthTime: Date, // US 4.1.8: Actual time vessel berthed at dock
    actualUnberthTime: Date, // US 4.1.8: Actual time vessel unberthed from dock
    berth: { type: String, required: true },
    createdBy: { type: String, default: 'system' },
    createdAt: { type: Date, default: Date.now },
    lastModifiedAt: Date,
    lastModifiedBy: String, // US 4.1.9: User who last modified the VVE
    status: { type: String, default: 'In Progress' },
    notes: String,
    executedOperations: [executedOperationSchema],
    auditTrail: [auditEntrySchema]
  },
  { timestamps: false }
);

vesselVisitExecutionSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id;
    delete ret._id;
    if (Array.isArray(ret.executedOperations)) {
      ret.executedOperations = ret.executedOperations.map(op => {
        if (op._id) {
          op.id = op._id;
          delete op._id;
        }
        return op;
      });
    }
    if (Array.isArray(ret.auditTrail)) {
      ret.auditTrail = ret.auditTrail.map(entry => {
        if (entry._id) {
          entry.id = entry._id;
          delete entry._id;
        }
        return entry;
      });
    }
    return ret;
  }
});

export const VesselVisitExecution = mongoose.model('VesselVisitExecution', vesselVisitExecutionSchema);
