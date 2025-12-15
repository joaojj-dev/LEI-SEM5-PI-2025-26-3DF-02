import express from 'express';
import { getMissingPlans } from '../controllers/vesselVisitNotificationController.js';

const router = express.Router();

router.get('/missing-plans', getMissingPlans);

export default router;
