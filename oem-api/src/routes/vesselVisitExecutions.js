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
  body('vvnId').isInt({ gt: 0 }),
  body('vesselId').notEmpty(),
  body('vesselName').notEmpty(),
  body('actualArrival').notEmpty(),
  body('berth').notEmpty(),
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
