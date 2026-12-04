import { Router } from 'express';
import { IncidentController } from '../controllers/incidentController.js';
import { reportSubmitLimiter } from '../middleware/rateLimiter.js';
import { optionalAuth, requireAuth, requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/alerts', IncidentController.getAlerts);
router.post('/', optionalAuth, reportSubmitLimiter, IncidentController.createIncident);
router.get('/', optionalAuth, IncidentController.getIncidents);
router.get('/admin/me', requireAuth, IncidentController.getAdminMe);
router.get('/admin/queue', requireAdmin, IncidentController.getAdminQueue);
router.get('/admin/audit-log', requireAdmin, IncidentController.getAuditLog);
router.get('/admin/export', requireAdmin, IncidentController.exportIncidents);
router.post('/admin/alerts', requireAdmin, IncidentController.createAlert);
router.delete('/admin/alerts/:id', requireAdmin, IncidentController.deleteAlert);
router.patch('/admin/:id', requireAdmin, IncidentController.updateModeration);
router.delete('/admin/:id', requireAdmin, IncidentController.deleteIncident);
router.get('/:id', optionalAuth, IncidentController.getIncidentById);
router.get('/:id/matches', optionalAuth, IncidentController.getMatches);
router.post('/:id/feedback', optionalAuth, IncidentController.submitFeedback);

export default router;

