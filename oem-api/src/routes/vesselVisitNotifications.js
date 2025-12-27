import express from 'express';
import { getMissingPlans } from '../controllers/vesselVisitNotificationController.js';
import { verifyToken, requireRole } from '../middleware/authz.js';

const router = express.Router();

router.use(verifyToken, requireRole(['port_authority_officer', 'admin']));

router.get('/missing-plans', getMissingPlans);

export default router;
