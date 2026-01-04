import express from 'express';
import { body } from 'express-validator';
import {
  getAll,
  getById,
  create,
  update,
  remove,
  removeByDate,
  removeByVvn,
  regenerate
} from '../controllers/operationPlanController.js';
import { verifyToken, requireRole } from '../middleware/authz.js';

const router = express.Router();

router.use(verifyToken);

const planRoles = ['logistics_operator', 'admin'];
const planDeleteByVvnRoles = [...planRoles, 'shippingagentrepresentative'];

router.get('/', requireRole(planRoles), getAll);
router.get('/:id', requireRole(planRoles), getById);
router.post('/', requireRole(planRoles), body('planName').notEmpty(), body('targetDate').notEmpty(), create);
router.put('/:id', requireRole(planRoles), body('modificationReason').notEmpty().withMessage('Modification reason is required'), update);
router.delete('/by-vvn/:vvnId', requireRole(planDeleteByVvnRoles), removeByVvn);
router.delete('/by-date/:targetDate', requireRole(planRoles), removeByDate);
router.delete('/:id', requireRole(planRoles), remove);
router.post('/regenerate-for-date', requireRole(planRoles), regenerate);

export default router;
