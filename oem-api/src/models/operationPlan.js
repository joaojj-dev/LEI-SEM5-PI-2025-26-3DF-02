import mongoose from 'mongoose';
import { v4 as uuid } from 'uuid';

const plannedOperationSchema = new mongoose.Schema(
  {
    _id: { type: String, default: uuid },
    taskId: String,
    notificationId: String,
    vesselId: String,
    vesselName: String,
    dockId: String,
    craneId: String,
    staffId: String,
    storageAreaId: String,
    startTime: Date,
    endTime: Date,
    operationType: String,
    delayMinutes: Number,
    numCranesUsed: Number,
    isMultiCrane: Boolean
  },
  { _id: false }
);

const changeLogSchema = new mongoose.Schema(
  {
    _id: { type: String, default: uuid },
    operationPlanId: String,
    changedAt: { type: Date, default: Date.now },
    changedBy: String,
    changeReason: String,
    fieldsChanged: String,
    oldValues: String,
    newValues: String
  },
  { _id: false }
);

const operationPlanSchema = new mongoose.Schema(
  {
    _id: { type: String, default: uuid },
    planName: { type: String, required: true },
    planningRunId: { type: String, default: '' },
    generatedAt: { type: Date, default: Date.now },
    algorithmUsed: { type: String, default: '' },
    targetDate: { type: String, required: true },
    createdBy: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
    status: { type: String, default: 'Draft' },
    notes: { type: String },
    operations: [plannedOperationSchema],
    lastModifiedBy: String,
    lastModifiedAt: Date,
    lastModificationReason: String,
    changeHistory: [changeLogSchema]
  },
  { timestamps: false }
);

operationPlanSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id;
    delete ret._id;
    if (Array.isArray(ret.operations)) {
      ret.operations = ret.operations.map(op => {
        if (op._id) {
          op.id = op._id;
          delete op._id;
        }
        return op;
      });
    }
    if (Array.isArray(ret.changeHistory)) {
      ret.changeHistory = ret.changeHistory.map(ch => {
        if (ch._id) {
          ch.id = ch._id;
          delete ch._id;
        }
        return ch;
      });
    }
    return ret;
  }
});

export const OperationPlan = mongoose.model('OperationPlan', operationPlanSchema);
