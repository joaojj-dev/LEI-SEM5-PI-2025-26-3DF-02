import mongoose from 'mongoose';
import { v4 as uuid } from 'uuid';

const complementaryTaskSchema = new mongoose.Schema(
  {
    _id: { type: String, default: uuid },
    categoryId: { type: String, required: true },
    vesselVisitId: { type: Number, required: true },
    responsibleTeam: { type: String, required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date },
    status: {
      type: String,
      enum: ['Planned', 'Ongoing', 'Completed', 'Cancelled'],
      default: 'Planned'
    },
    isSuspending: { type: Boolean, default: false }
  },
  { timestamps: true }
);

complementaryTaskSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  }
});

export const ComplementaryTask = mongoose.model('ComplementaryTask', complementaryTaskSchema);

