import express from 'express';
import { body } from 'express-validator';
import {
  getAll,
  getById,
  create,
  updateByCode,
  remove,
  removeByCode
} from '../controllers/incidentTypeController.js';
import { verifyToken, requireRole } from '../middleware/authz.js';

const router = express.Router();

router.use(verifyToken, requireRole(['port_authority_officer', 'admin']));

router.get('/', getAll);
router.get('/:id', getById);
router.post(
  '/',
  body('code').notEmpty().isLength({ max: 30 }).matches(/^[A-Za-z0-9-]+$/),
  body('name').notEmpty(),
  body('description').notEmpty(),
  body('severity').isIn(['Minor', 'Major', 'Critical']),
  create
);
router.put(
  '/code/:code',
  body('code')
    .optional()
    .custom((value, { req }) => {
      if (value && value !== req.params.code) {
        throw new Error('Code cannot be changed once created.');
      }
      return true;
    }),
  body('name').optional().notEmpty(),
  body('description').optional().isString(),
  body('severity').optional().isIn(['Minor', 'Major', 'Critical']),
  updateByCode
);
router.delete('/:code', removeByCode);

export default router;
