import express from 'express';
import { body } from 'express-validator';
import {
  getAll,
  getById,
  create,
  update,
  remove,
  removeByDate,
  regenerate
} from '../controllers/operationPlanController.js';
import { verifyToken, requireRole } from '../middleware/authz.js';

const router = express.Router();

router.use(verifyToken, requireRole(['logistics_operator', 'admin']));

router.get('/', getAll);
router.get('/:id', getById);
router.post('/', body('planName').notEmpty(), body('targetDate').notEmpty(), create);
router.put('/:id', body('modificationReason').notEmpty().withMessage('Modification reason is required'), update);
router.delete('/:id', remove);
router.delete('/by-date/:targetDate', removeByDate);
router.post('/regenerate-for-date', regenerate);

export default router;
