import { RadarService } from '../services/radarService.js';

export const getRadarSummary = async (req, res, next) => {
  try {
    const { category = 'All', range = '30d', region = 'All' } = req.query;
    const summary = await RadarService.getRadarSummary({ category, range, region });
    res.json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
};

export const getRadarCities = async (req, res, next) => {
  try {
    res.json({ success: true, data: RadarService.getCitiesCatalog() });
  } catch (error) {
    next(error);
  }
};

export const getNearbyPins = async (req, res, next) => {
  try {
    const { lat, lng, radiusKm = 30, city = '', category = 'All' } = req.query;
    const nearby = await RadarService.getNearbyPins({ lat, lng, radiusKm, city, category });
    res.json({ success: true, data: nearby });
  } catch (error) {
    next(error);
  }
};

export const geocodeIndiaPlace = async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    if (q.length < 2) {
      return res.status(400).json({ success: false, error: 'Enter at least 2 characters to search.' });
    }

    // 1. Check built-in 24 major Indian cities first for instant zero-latency match
    const catalog = RadarService.getCitiesCatalog();
    const localMatch = catalog.find(
      (c) => c.city.toLowerCase() === q.toLowerCase() || c.city.toLowerCase().startsWith(q.toLowerCase())
    );
    if (localMatch && localMatch.city.toLowerCase() === q.toLowerCase()) {
      return res.json({
        success: true,
        data: [
          {
            name: localMatch.city,
            state: localMatch.state,
            displayName: `${localMatch.city}, ${localMatch.state}, India`,
            lat: localMatch.lat,
            lng: localMatch.lng,
            isHub: true,
          },
        ],
      });
    }

    // 2. Query OpenStreetMap Nominatim restricted to India for any city, town, village, or locality
    const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=in&limit=5&q=${encodeURIComponent(q)}`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'FraudLens-India-Scam-Radar/1.0 (https://fraud-lens-sand.vercel.app)',
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      if (localMatch) {
        return res.json({
          success: true,
          data: [
            {
              name: localMatch.city,
              state: localMatch.state,
              displayName: `${localMatch.city}, ${localMatch.state}, India`,
              lat: localMatch.lat,
              lng: localMatch.lng,
              isHub: true,
            },
          ],
        });
      }
      return res.status(502).json({ success: false, error: 'Location search service is temporarily unavailable.' });
    }

    const raw = await response.json();
    const results = (Array.isArray(raw) ? raw : []).map((item) => {
      const addr = item.address || {};
      const name =
        addr.city ||
        addr.town ||
        addr.village ||
        addr.suburb ||
        addr.county ||
        item.name ||
        q;
      const state = addr.state || 'India';
      return {
        name,
        state,
        displayName: item.display_name,
        lat: Number(item.lat),
        lng: Number(item.lon),
        isHub: false,
      };
    });

    res.json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
};

export const createRadarPing = async (req, res, next) => {
  try {
    const { city, fraud_category, platform, lat, lng, locality } = req.body;
    const session_token = req.headers['x-session-token'] || '';
    const ip = req.ip || req.headers['x-forwarded-for'] || '';
    const ping = await RadarService.recordPing({
      city,
      fraud_category,
      platform,
      session_token,
      ip,
      lat,
      lng,
      locality,
    });
    res.status(201).json({ success: true, data: ping });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: error.message });
    }
    next(error);
  }
};

export const getAdminRadarPings = async (req, res, next) => {
  try {
    const pings = await RadarService.getAdminPings();
    res.json({ success: true, data: pings });
  } catch (error) {
    next(error);
  }
};

export const deleteAdminRadarPing = async (req, res, next) => {
  try {
    const removed = await RadarService.deleteAdminPing(req.params.id);
    res.json({ success: true, data: removed });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: error.message });
    }
    next(error);
  }
};
