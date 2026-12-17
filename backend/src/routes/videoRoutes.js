import { Router } from 'express';
import { VideoController } from '../controllers/videoController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/trending', VideoController.getTrending);
router.post('/admin', requireAdmin, VideoController.addAdminVideo);
router.delete('/admin/:id', requireAdmin, VideoController.deleteAdminVideo);

export default router;
