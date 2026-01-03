import express from 'express';
import { body } from 'express-validator';
import {
  getAll,
  getById,
  create,
  update,
  remove
} from '../controllers/complementaryTaskCategoryController.js';
import { verifyToken, requireRole } from '../middleware/authz.js';

const router = express.Router();

router.use(verifyToken, requireRole(['admin', 'port_authority_officer']));

router.get('/', getAll);
router.get('/:id', getById);
router.post(
  '/',
  body('code').notEmpty(),
  body('name').notEmpty(),
  create
);
router.put('/:id', update);
router.delete('/:id', remove);

export default router;

