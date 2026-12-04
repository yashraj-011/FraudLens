import { Router } from 'express';
import { StatsController } from '../controllers/statsController.js';

const router = Router();

router.get('/overview', StatsController.getOverview);
router.get('/trends', StatsController.getTrends);

export default router;

