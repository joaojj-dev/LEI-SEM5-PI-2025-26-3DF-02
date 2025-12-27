import mongoose from 'mongoose';
import { v4 as uuid } from 'uuid';

const incidentTypeSchema = new mongoose.Schema(
  {
    _id: { type: String, default: uuid },
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    severity: { type: String, enum: ['Minor', 'Major', 'Critical'], default: 'Minor' },
    description: String,
    parentIncidentTypeId: String
  },
  { timestamps: false }
);

incidentTypeSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  }
});

export const IncidentType = mongoose.model('IncidentType', incidentTypeSchema);
