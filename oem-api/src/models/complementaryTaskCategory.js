import mongoose from 'mongoose';
import { v4 as uuid } from 'uuid';

const complementaryTaskCategorySchema = new mongoose.Schema(
  {
    _id: { type: String, default: uuid },
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: String,
    defaultDuration: { type: Number, default: 60 }
  },
  { timestamps: false }
);

complementaryTaskCategorySchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  }
});

export const ComplementaryTaskCategory = mongoose.model('ComplementaryTaskCategory', complementaryTaskCategorySchema);

