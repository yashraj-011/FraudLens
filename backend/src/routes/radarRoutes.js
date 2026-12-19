import express from 'express';
import {
  getRadarSummary,
  getRadarCities,
  getNearbyPins,
  geocodeIndiaPlace,
  createRadarPing,
  getAdminRadarPings,
  deleteAdminRadarPing,
} from '../controllers/radarController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/summary', getRadarSummary);
router.get('/cities', getRadarCities);
router.get('/nearby', getNearbyPins);
router.get('/geocode', geocodeIndiaPlace);
router.post('/ping', createRadarPing);
router.get('/admin/pings', requireAdmin, getAdminRadarPings);
router.delete('/admin/pings/:id', requireAdmin, deleteAdminRadarPing);

export default router;
