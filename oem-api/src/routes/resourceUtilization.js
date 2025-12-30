import express from 'express';
import { getUtilization } from '../controllers/resourceUtilizationController.js';
import { verifyToken, requireRole } from '../middleware/authz.js';

const router = express.Router();

router.use(verifyToken, requireRole(['logistics_operator', 'admin']));

router.get('/', getUtilization);

export default router;