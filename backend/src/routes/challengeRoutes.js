import express from 'express';
import {
  getChallengeQuestions,
  gradeFreeChallenge,
  listPublicContests,
  getContestDetails,
  createContestOrder,
  verifyContestPayment,
  startContestAttempt,
  submitContestEntry,
  listAdminContests,
  createAdminContest,
  updateAdminContestStatus,
  deleteAdminContest,
  exportAdminContestCsv,
} from '../controllers/challengeController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public Viral Challenge & Contests
router.get('/questions', getChallengeQuestions);
router.post('/grade', gradeFreeChallenge);
router.get('/contests', listPublicContests);
router.get('/contests/:code', getContestDetails);
router.post('/contests/:code/create-order', createContestOrder);
router.post('/contests/:code/verify-payment', verifyContestPayment);
router.post('/contests/:code/start', startContestAttempt);
router.post('/contests/:code/submit', submitContestEntry);

// Admin Bootcamp Contest Management
router.get('/admin/contests', requireAdmin, listAdminContests);
router.post('/admin/contests', requireAdmin, createAdminContest);
router.patch('/admin/contests/:code', requireAdmin, updateAdminContestStatus);
router.delete('/admin/contests/:code', requireAdmin, deleteAdminContest);
router.get('/admin/contests/:code/export', requireAdmin, exportAdminContestCsv);

export default router;
