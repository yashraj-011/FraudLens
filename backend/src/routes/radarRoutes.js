import express from 'express';
import {
  getRadarSummary,
  getRadarCities,
  getNearbyPins,
  geocodeIndiaPlace,
  createRadarPing,
} from '../controllers/radarController.js';

const router = express.Router();

router.get('/summary', getRadarSummary);
router.get('/cities', getRadarCities);
router.get('/nearby', getNearbyPins);
router.get('/geocode', geocodeIndiaPlace);
router.post('/ping', createRadarPing);

export default router;
