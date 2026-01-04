import express from 'express';
import { body } from 'express-validator';
import {
  getAll,
  getById,
  create,
  update,
  remove
} from '../controllers/incidentController.js';
import { verifyToken, requireRole } from '../middleware/authz.js';

const router = express.Router();

router.use(verifyToken, requireRole(['logistics_operator', 'port_authority_officer', 'admin']));

router.get('/', getAll);
router.get('/:id', getById);
router.post(
  '/',
  body('incidentTypeId').notEmpty(),
  body('startTime').notEmpty().isISO8601(),
  body('severity').isIn(['Minor', 'Major', 'Critical']),
  body('description').notEmpty(),
  body('responsibleUserId').notEmpty(),
  create
);
router.put(
  '/:id',
  body('severity').optional().isIn(['Minor', 'Major', 'Critical']),
  body('description').optional().isString(),
  body('endTime').optional().isISO8601(),
  body('affectedVveIds').optional().isArray(),
  update
);
router.delete('/:id', remove);

export default router;
