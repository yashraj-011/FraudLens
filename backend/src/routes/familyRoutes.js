import { Router } from 'express';
import { FamilyController } from '../controllers/familyController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/catalogs', FamilyController.getCatalogs);
router.get('/circles', optionalAuth, FamilyController.getMyCircles);
router.post('/circles', optionalAuth, FamilyController.createCircle);
router.post('/circles/join', optionalAuth, FamilyController.joinCircle);
router.get('/circles/:circleId/dashboard', optionalAuth, FamilyController.getDashboard);
router.patch('/circles/:circleId', optionalAuth, FamilyController.updateCircle);
router.delete('/circles/:circleId', optionalAuth, FamilyController.deleteCircle);
router.post('/circles/:circleId/members', optionalAuth, FamilyController.addMember);
router.patch('/circles/:circleId/members/:memberId', optionalAuth, FamilyController.updateMember);
router.patch('/circles/:circleId/members/:memberId/consent', optionalAuth, FamilyController.updateConsent);
router.delete('/circles/:circleId/members/:memberId', optionalAuth, FamilyController.removeMember);
router.post('/circles/:circleId/triage', optionalAuth, FamilyController.createTriage);
router.patch('/circles/:circleId/triage/:requestId', optionalAuth, FamilyController.resolveTriage);
router.post('/circles/:circleId/checklist', optionalAuth, FamilyController.toggleChecklist);

export default router;
