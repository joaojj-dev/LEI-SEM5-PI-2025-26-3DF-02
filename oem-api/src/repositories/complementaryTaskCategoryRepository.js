import { ComplementaryTaskCategory } from '../models/complementaryTaskCategory.js';

export const complementaryTaskCategoryRepository = {
  findAll() {
    return ComplementaryTaskCategory.find().sort({ name: 1 });
  },
  findById(id) {
    return ComplementaryTaskCategory.findById(id);
  },
  findByCode(code) {
    return ComplementaryTaskCategory.findOne({ code: new RegExp(`^${code}$`, 'i') });
  },
  create(data) {
    return ComplementaryTaskCategory.create(data);
  },
  update(id, data) {
    return ComplementaryTaskCategory.findByIdAndUpdate(id, data, { new: true });
  },
  delete(id) {
    return ComplementaryTaskCategory.findByIdAndDelete(id);
  }
};

