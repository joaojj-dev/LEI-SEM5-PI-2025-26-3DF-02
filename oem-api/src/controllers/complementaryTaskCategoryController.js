import {
  listCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory
} from '../services/complementaryTaskCategoryService.js';

export async function getAll(req, res) {
  try {
    const items = await listCategories();
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Failed to list categories', error: err.message });
  }
}

export async function getById(req, res) {
  try {
    const entity = await getCategory(req.params.id);
    if (!entity) return res.status(404).json({ message: 'Category not found' });
    res.json(entity);
  } catch (err) {
    res.status(500).json({ message: 'Failed to get category', error: err.message });
  }
}

export async function create(req, res) {
  try {
    const entity = await createCategory(req.body);
    res.status(201).json(entity);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to create category' });
  }
}

export async function update(req, res) {
  try {
    const entity = await updateCategory(req.params.id, req.body);
    if (!entity) return res.status(404).json({ message: 'Category not found' });
    res.json(entity);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update category' });
  }
}

export async function remove(req, res) {
  try {
    const result = await deleteCategory(req.params.id);
    if (!result) return res.status(404).json({ message: 'Category not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete category', error: err.message });
  }
}

