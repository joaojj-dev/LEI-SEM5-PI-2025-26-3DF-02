import express from 'express';
import { body } from 'express-validator';
import {
  getAll,
  getById,
  create,
  update,
  remove,
  start,
  complete,
  cancel
} from '../controllers/complementaryTaskController.js';
import { verifyToken, requireRole } from '../middleware/authz.js';

const router = express.Router();

router.use(verifyToken, requireRole(['logistics_operator', 'admin']));

router.get('/', getAll);
router.get('/:id', getById);
router.post(
  '/',
  body('categoryId').notEmpty(),
  body('vesselVisitId').notEmpty(),
  body('responsibleTeam').notEmpty(),
  body('startTime').notEmpty().isISO8601(),
  create
);
router.put('/:id', update);
router.delete('/:id', remove);

// Actions
router.patch('/:id/start', start);
router.patch('/:id/complete', complete);
router.patch('/:id/cancel', cancel);

export default router;

