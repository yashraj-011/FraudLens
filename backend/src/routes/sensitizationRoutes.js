import { Router } from 'express';
import { SensitizationController } from '../controllers/sensitizationController.js';
import { optionalAuth, requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/tracks', SensitizationController.getTracks);
router.get('/lessons/:id', SensitizationController.getLesson);
router.get('/progress', optionalAuth, SensitizationController.getProgress);
router.post('/progress', optionalAuth, SensitizationController.saveProgress);
router.get('/checklist', optionalAuth, SensitizationController.getChecklist);
router.post('/checklist', optionalAuth, SensitizationController.saveChecklistItem);
router.get('/admin/overview', requireAdmin, SensitizationController.getAdminOverview);
router.post('/admin/lessons', requireAdmin, SensitizationController.createAdminLesson);
router.patch('/admin/lessons/:id', requireAdmin, SensitizationController.updateAdminLesson);

export default router;
