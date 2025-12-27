import express from 'express';
import { body } from 'express-validator';
import {
  getAll,
  getById,
  create,
  update,
  remove,
  complete
} from '../controllers/vesselVisitExecutionController.js';
import { verifyToken, requireRole } from '../middleware/authz.js';

const router = express.Router();

router.use(verifyToken);

router.get('/', requireRole(['logistics_operator', 'admin']), getAll);
router.get('/:id', requireRole(['logistics_operator', 'admin', 'port_authority_officer']), getById);
router.post(
  '/',
  requireRole(['logistics_operator', 'admin']),
  body('vvnId').isInt({ gt: 0 }).withMessage('VVN ID must be a positive integer'),
  body('vesselId').notEmpty().withMessage('Vessel ID is required'),
  body('vesselName').notEmpty().withMessage('Vessel Name is required'),
  body('actualArrival').notEmpty().withMessage('Actual Arrival is required'),
  body('actualDeparture').notEmpty().withMessage('Actual Departure is required'),
  body('berth').notEmpty().withMessage('Berth is required'),
  create
);
router.put(
  '/:id',
  requireRole(['logistics_operator', 'admin']),
  body('actualArrival').optional().isISO8601(),
  body('actualDeparture').optional().isISO8601(),
  body('actualBerthTime').optional().isISO8601(),
  body('actualUnberthTime').optional().isISO8601(),
  body('actualPortDeparture').optional().isISO8601(),
  update
);
router.delete('/:id', requireRole(['admin']), remove);
router.post(
  '/:id/complete',
  requireRole(['logistics_operator', 'admin']),
  body('actualUnberthTime').isISO8601(),
  body('actualPortDeparture').isISO8601(),
  complete
);

export default router;
