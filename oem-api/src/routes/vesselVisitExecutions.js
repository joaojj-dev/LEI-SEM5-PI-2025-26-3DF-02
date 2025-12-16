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

const router = express.Router();

router.get('/', getAll);
router.get('/:id', getById);
router.post(
  '/',
  body('vvnId').isInt({ gt: 0 }).withMessage('VVN ID must be a positive integer'),
  body('vesselId').notEmpty().withMessage('Vessel ID is required'),
  body('vesselName').notEmpty().withMessage('Vessel Name is required'),
  body('actualArrival').notEmpty().withMessage('Actual Arrival is required'),
  body('actualDeparture').notEmpty().withMessage('Actual Departure is required'),
  body('berth').notEmpty().withMessage('Berth is required'),
  create
);
router.put('/:id', update);
router.delete('/:id', remove);
router.post(
  '/:id/complete',
  body('actualUnberthTime').isISO8601(),
  body('actualPortDeparture').isISO8601(),
  complete
);

export default router;
