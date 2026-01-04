import mongoose from 'mongoose';
import { v4 as uuid } from 'uuid';

const incidentTypeSnapshotSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    code: { type: String },
    name: { type: String, required: true },
    description: { type: String },
    severity: { type: String }
  },
  { _id: false }
);

const incidentSchema = new mongoose.Schema(
  {
    _id: { type: String, default: uuid },
    incidentTypeId: { type: String, required: true },
    incidentType: { type: incidentTypeSnapshotSchema, required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date },
    severity: { type: String, enum: ['Minor', 'Major', 'Critical'], required: true },
    description: { type: String, required: true },
    responsibleUserId: { type: String, required: true },
    affectedVveIds: { type: [String], default: [] },
    vesselId: { type: String }
  },
  { timestamps: true }
);

incidentSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  }
});

export const Incident = mongoose.model('Incident', incidentSchema);
