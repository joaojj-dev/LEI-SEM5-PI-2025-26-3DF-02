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
  body('code').notEmpty().isLength({ max: 10 }).matches(/^[A-Za-z0-9-]+$/),
  body('name').notEmpty(),
  body('description').notEmpty(),
  body('severity').isIn(['Minor', 'Major', 'Critical']),
  create
);
router.put(
  '/:id',
  body('code').optional().custom(() => {
    // Code is immutable after creation.
    throw new Error('Code cannot be changed once created.');
  }),
  body('description').optional().isString(),
  body('severity').optional().isIn(['Minor', 'Major', 'Critical']),
  update
);
router.delete('/:id', remove);

export default router;
