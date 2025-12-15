import express from 'express';
import { body } from 'express-validator';
import {
  getAll,
  getById,
  create,
  update,
  remove
} from '../controllers/incidentTypeController.js';

const router = express.Router();

router.get('/', getAll);
router.get('/:id', getById);
router.post('/', body('code').notEmpty(), body('name').notEmpty(), create);
router.put('/:id', update);
router.delete('/:id', remove);

export default router;
