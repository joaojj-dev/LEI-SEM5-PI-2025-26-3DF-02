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
router.post(
  '/',
  body('code').notEmpty(),
  body('name').notEmpty(),
  body('severity').optional().isIn(['Minor', 'Major', 'Critical', 'Info']),
  create
);
router.put(
  '/:id',
  body('severity').optional().isIn(['Minor', 'Major', 'Critical', 'Info']),
  update
);
router.delete('/:id', remove);

export default router;
