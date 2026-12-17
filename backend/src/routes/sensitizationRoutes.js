import { Router } from 'express';
import { SensitizationController } from '../controllers/sensitizationController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/tracks', SensitizationController.getTracks);
router.get('/lessons/:id', SensitizationController.getLesson);
router.get('/progress', optionalAuth, SensitizationController.getProgress);
router.post('/progress', optionalAuth, SensitizationController.saveProgress);

export default router;
