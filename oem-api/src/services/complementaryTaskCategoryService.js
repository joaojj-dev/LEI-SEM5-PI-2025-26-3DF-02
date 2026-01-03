import { complementaryTaskCategoryRepository } from '../repositories/complementaryTaskCategoryRepository.js';

export async function listCategories() {
  const items = await complementaryTaskCategoryRepository.findAll();
  return items.map(i => i.toJSON());
}

export async function getCategory(id) {
  const entity = await complementaryTaskCategoryRepository.findById(id);
  return entity ? entity.toJSON() : null;
}

export async function createCategory(payload) {
  if (!payload.code || !payload.name) {
    throw new Error('Code and Name are required.');
  }

  const duplicate = await complementaryTaskCategoryRepository.findByCode(payload.code.trim());
  if (duplicate) {
    throw new Error('Code must be unique.');
  }

  const entity = await complementaryTaskCategoryRepository.create({
    code: payload.code.trim(),
    name: payload.name.trim(),
    description: payload.description,
    defaultDuration: payload.defaultDuration
  });
  return entity.toJSON();
}

export async function updateCategory(id, payload) {
  const existing = await complementaryTaskCategoryRepository.findById(id);
  if (!existing) return null;

  if (payload.code && payload.code.trim().toLowerCase() !== existing.code.toLowerCase()) {
    const duplicate = await complementaryTaskCategoryRepository.findByCode(payload.code.trim());
    if (duplicate) {
      throw new Error('Code must be unique.');
    }
  }

  const updated = await complementaryTaskCategoryRepository.update(id, payload);
  return updated.toJSON();
}

export async function deleteCategory(id) {
  return complementaryTaskCategoryRepository.delete(id);
}

