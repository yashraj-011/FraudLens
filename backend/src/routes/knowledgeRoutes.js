import { Router } from 'express';
import { KnowledgeController } from '../controllers/knowledgeController.js';

const router = Router();

router.get('/categories', KnowledgeController.getFraudCategories);
router.get('/journeys/:category', KnowledgeController.getJourney);
router.get('/patterns', KnowledgeController.getPatterns);
router.get('/safety/:category', KnowledgeController.getSafetyGuidance);

export default router;

