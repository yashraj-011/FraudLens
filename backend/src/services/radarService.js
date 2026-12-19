import crypto from 'crypto';
import { supabase, isLiveSupabase } from '../config/supabase.js';
import { IncidentService } from './incidentService.js';

// Geographic directory of 24 major Indian cities across all regions (no fake counts)
export const INDIA_CITIES = [
  { city: 'Delhi NCR', state: 'Delhi', region: 'North', lat: 28.6139, lng: 77.2090 },
  { city: 'Mumbai', state: 'Maharashtra', region: 'West', lat: 19.0760, lng: 72.8777 },
  { city: 'Pune', state: 'Maharashtra', region: 'West', lat: 18.5204, lng: 73.8567 },
  { city: 'Bengaluru', state: 'Karnataka', region: 'South', lat: 12.9716, lng: 77.5946 },
  { city: 'Hyderabad', state: 'Telangana', region: 'South', lat: 17.3850, lng: 78.4867 },
  { city: 'Chennai', state: 'Tamil Nadu', region: 'South', lat: 13.0827, lng: 80.2707 },
  { city: 'Kolkata', state: 'West Bengal', region: 'East', lat: 22.5726, lng: 88.3639 },
  { city: 'Ahmedabad', state: 'Gujarat', region: 'West', lat: 23.0225, lng: 72.5714 },
  { city: 'Jaipur', state: 'Rajasthan', region: 'North', lat: 26.9124, lng: 75.7873 },
  { city: 'Lucknow', state: 'Uttar Pradesh', region: 'North', lat: 26.8467, lng: 80.9462 },
  { city: 'Surat', state: 'Gujarat', region: 'West', lat: 21.1702, lng: 72.8311 },
  { city: 'Nagpur', state: 'Maharashtra', region: 'Central', lat: 21.1458, lng: 79.0882 },
  { city: 'Indore', state: 'Madhya Pradesh', region: 'Central', lat: 22.7196, lng: 75.8577 },
  { city: 'Bhopal', state: 'Madhya Pradesh', region: 'Central', lat: 23.2599, lng: 77.4126 },
  { city: 'Kochi', state: 'Kerala', region: 'South', lat: 9.9312, lng: 76.2673 },
  { city: 'Coimbatore', state: 'Tamil Nadu', region: 'South', lat: 11.0168, lng: 76.9558 },
  { city: 'Chandigarh', state: 'Chandigarh', region: 'North', lat: 30.7333, lng: 76.7794 },
  { city: 'Patna', state: 'Bihar', region: 'East', lat: 25.5941, lng: 85.1376 },
  { city: 'Visakhapatnam', state: 'Andhra Pradesh', region: 'South', lat: 17.6868, lng: 83.2185 },
  { city: 'Guwahati', state: 'Assam', region: 'North-East', lat: 26.1445, lng: 91.7362 },
  { city: 'Bhubaneswar', state: 'Odisha', region: 'East', lat: 20.2961, lng: 85.8245 },
  { city: 'Dehradun', state: 'Uttarakhand', region: 'North', lat: 30.3165, lng: 78.0322 },
  { city: 'Ranchi', state: 'Jharkhand', region: 'East', lat: 23.3441, lng: 85.3096 },
  { city: 'Srinagar', state: 'Jammu & Kashmir', region: 'North', lat: 34.0837, lng: 74.7973 },
];

export const RADAR_CATEGORIES = [
  'Digital Arrest / KYC',
  'UPI or Payment Fraud',
  'Investment Scam',
  'Job Scam',
  'Phishing or Malicious Link',
  'Online Shopping Fraud',
  'Sextortion or Online Blackmail',
  'Identity Theft',
];

const SAFETY_TIPS = {
  'Digital Arrest / KYC': 'Police, CBI, and TRAI never conduct arrests or demand money over video calls. Hang up immediately and dial 1930.',
  'UPI or Payment Fraud': 'You NEVER need to enter your UPI PIN or scan a QR code to receive money. Decline unknown collect requests.',
  'Investment Scam': 'Unrealistic daily returns on WhatsApp/Telegram trading groups are traps. Verify brokers on SEBI before investing.',
  'Job Scam': 'Legitimate employers never ask for registration fees, security deposits, or prepaid task recharges.',
  'Phishing or Malicious Link': 'Do not click shortened SMS links claiming electricity disconnection, parcel hold, or bank KYC expiry.',
  'Online Shopping Fraud': 'Avoid deep-discount Instagram/social ads with no COD option or verified domain. Check the URL before paying.',
  'Sextortion or Online Blackmail': 'Do not pay blackmailers—paying leads to more demands. Lock social privacy, save screenshots, and report on cybercrime.gov.in.',
  'Identity Theft': 'Never share OTPs, Aadhaar copies, or remote-access apps (AnyDesk/TeamViewer) with unknown callers.',
};

// In-memory community pings synced with Supabase when live
let localPings = [];
let lastPingSync = 0;

// Anti-spam cooldown tracker: key -> timestamp (5 minutes per session/IP + city + category)
const pingCooldowns = new Map();
const PING_COOLDOWN_MS = 5 * 60 * 1000;

export function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

// Slight privacy jitter (~250m) so exact home coordinates are never exposed
function privacyJitter(lat, lng) {
  const jitterLat = (Math.random() - 0.5) * 0.0045;
  const jitterLng = (Math.random() - 0.5) * 0.0045;
  return {
    lat: Number((lat + jitterLat).toFixed(5)),
    lng: Number((lng + jitterLng).toFixed(5)),
  };
}

function findNearestCity(lat, lng) {
  let nearest = INDIA_CITIES[0];
  let bestDist = Infinity;
  for (const c of INDIA_CITIES) {
    const d = haversineKm(lat, lng, c.lat, c.lng);
    if (d < bestDist) {
      bestDist = d;
      nearest = c;
    }
  }
  return { ...nearest, distanceKm: bestDist };
}

function normalizeCategory(cat) {
  if (!cat) return 'UPI or Payment Fraud';
  const lower = String(cat).toLowerCase();
  if (lower.includes('digital arrest') || lower.includes('kyc')) return 'Digital Arrest / KYC';
  if (lower.includes('upi') || lower.includes('payment')) return 'UPI or Payment Fraud';
  if (lower.includes('invest') || lower.includes('trading') || lower.includes('crypto')) return 'Investment Scam';
  if (lower.includes('job') || lower.includes('task')) return 'Job Scam';
  if (lower.includes('phish') || lower.includes('link')) return 'Phishing or Malicious Link';
  if (lower.includes('shop') || lower.includes('commerce')) return 'Online Shopping Fraud';
  if (lower.includes('sextortion') || lower.includes('blackmail')) return 'Sextortion or Online Blackmail';
  if (lower.includes('identity') || lower.includes('sim')) return 'Identity Theft';
  return cat;
}

async function syncPingsFromSupabase() {
  if (!isLiveSupabase || !supabase || process.env.NODE_ENV === 'test') return;
  const now = Date.now();
  if (now - lastPingSync < 15_000) return;
  lastPingSync = now;
  try {
    const { data, error } = await supabase
      .from('city_scam_pings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1000);
    if (!error && Array.isArray(data)) {
      const dbIds = new Set(data.map((d) => d.id));
      localPings = [...data, ...localPings.filter((p) => !dbIds.has(p.id))];
    }
  } catch {
    // Gracefully continue with in-memory pings if table doesn't exist yet
  }
}

export class RadarService {
  static getCitiesCatalog() {
    return INDIA_CITIES.map(({ city, state, region, lat, lng }) => ({
      city,
      state,
      region,
      lat,
      lng,
    }));
  }

  static async getRadarSummary({ category = 'All', range = '30d', region = 'All' } = {}) {
    await syncPingsFromSupabase();

    const now = Date.now();
    const rangeMs =
      range === '7d'
        ? 7 * 24 * 60 * 60 * 1000
        : range === '30d'
          ? 30 * 24 * 60 * 60 * 1000
          : null;

    const rawIncidents = IncidentService.getAllForStats ? await IncidentService.getAllForStats() : [];
    const allIncidents = Array.isArray(rawIncidents) ? rawIncidents : [];
    const filteredIncidents = allIncidents.filter((inc) => {
      if (!inc.city && !(Number.isFinite(Number(inc.latitude)) && Number.isFinite(Number(inc.longitude)))) {
        return false;
      }
      if (rangeMs) {
        const ts = new Date(inc.created_at || inc.incident_date || 0).getTime();
        if (ts && now - ts > rangeMs) return false;
      }
      return true;
    });

    const filteredPings = localPings.filter((p) => {
      if (rangeMs) {
        const ts = new Date(p.created_at || 0).getTime();
        if (ts && now - ts > rangeMs) return false;
      }
      return true;
    });

    const selectedCategory = category && category !== 'All' ? normalizeCategory(category) : null;

    const citiesData = INDIA_CITIES.filter((c) => !region || region === 'All' || c.region === region).map((cityInfo) => {
      const categoryCounts = {};
      const platformCounts = {};
      let liveReportCount = 0;
      let livePingCount = 0;

      for (const inc of filteredIncidents) {
        const incCity =
          inc.city ||
          (Number.isFinite(Number(inc.latitude)) && Number.isFinite(Number(inc.longitude))
            ? findNearestCity(Number(inc.latitude), Number(inc.longitude)).city
            : '');
        if (String(incCity).toLowerCase() === cityInfo.city.toLowerCase()) {
          const normCat = normalizeCategory(inc.fraud_category);
          categoryCounts[normCat] = (categoryCounts[normCat] || 0) + 1;
          const plat = inc.platform || inc.contact_channel || 'WhatsApp';
          platformCounts[plat] = (platformCounts[plat] || 0) + 1;
          liveReportCount += 1;
        }
      }

      for (const ping of filteredPings) {
        if (String(ping.city || '').toLowerCase() === cityInfo.city.toLowerCase()) {
          const normCat = normalizeCategory(ping.fraud_category);
          categoryCounts[normCat] = (categoryCounts[normCat] || 0) + 1;
          const plat = ping.platform || 'Phone Call / SMS';
          platformCounts[plat] = (platformCounts[plat] || 0) + 1;
          livePingCount += 1;
        }
      }

      const allCatSum = Object.values(categoryCounts).reduce((a, b) => a + b, 0);
      const totalSignals = selectedCategory ? categoryCounts[selectedCategory] || 0 : allCatSum;

      const sortedCategories = Object.entries(categoryCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => ({
          name,
          count,
          percentage: allCatSum > 0 ? Math.round((count / allCatSum) * 100) : 0,
        }));

      const topScam =
        totalSignals > 0
          ? selectedCategory || sortedCategories[0]?.name || 'None yet'
          : 'No reports yet';

      const topPlatforms = Object.entries(platformCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name, count]) => ({ name, count }));

      const riskLevel =
        totalSignals >= 5
          ? 'High Surge'
          : totalSignals >= 2
            ? 'Elevated'
            : totalSignals >= 1
              ? 'Watch'
              : 'No Alerts';

      return {
        city: cityInfo.city,
        state: cityInfo.state,
        region: cityInfo.region,
        lat: cityInfo.lat,
        lng: cityInfo.lng,
        totalSignals,
        liveReportCount,
        livePingCount,
        riskLevel,
        topScam,
        safetyTip: SAFETY_TIPS[topScam] || 'Stay vigilant: never share OTPs, UPI PINs, or transfer money under pressure. Dial 1930 for emergencies.',
        categories: sortedCategories.slice(0, 5),
        topPlatforms,
      };
    });

    // Sort by real live activity descending, then alphabetically
    citiesData.sort((a, b) => b.totalSignals - a.totalSignals || a.city.localeCompare(b.city));

    const nationalCategoryTotals = {};
    const regionalTotals = {};
    let totalNationalSignals = 0;
    let totalLiveReports = 0;
    let totalLivePings = 0;

    for (const c of citiesData) {
      totalNationalSignals += c.totalSignals;
      totalLiveReports += c.liveReportCount;
      totalLivePings += c.livePingCount;
      regionalTotals[c.region] = (regionalTotals[c.region] || 0) + c.totalSignals;
      for (const cat of c.categories) {
        nationalCategoryTotals[cat.name] = (nationalCategoryTotals[cat.name] || 0) + cat.count;
      }
    }

    const nationalTopCategories = Object.entries(nationalCategoryTotals)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));

    const regionalBreakdown = Object.entries(regionalTotals)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({
        name,
        count,
        percentage: totalNationalSignals > 0 ? Math.round((count / totalNationalSignals) * 100) : 0,
      }));

    const activeCities = citiesData.filter((c) => c.totalSignals > 0);

    return {
      range,
      category: category || 'All',
      region: region || 'All',
      updatedAt: new Date().toISOString(),
      national: {
        totalSignals: totalNationalSignals,
        totalLiveReports,
        totalLivePings,
        citiesTracked: citiesData.length,
        activeCitiesCount: activeCities.length,
        highSurgeCities: citiesData.filter((c) => c.riskLevel === 'High Surge').length,
        topScamIndia: nationalTopCategories[0]?.name || 'No reports yet',
        topCityIndia: activeCities[0]?.city || 'None yet',
        topCategories: nationalTopCategories.slice(0, 6),
        regionalBreakdown,
      },
      cities: citiesData,
    };
  }

  static async getNearbyPins({ lat, lng, radiusKm = 30, city = '', category = 'All' } = {}) {
    await syncPingsFromSupabase();

    const parsedLat = lat !== undefined && lat !== '' ? Number(lat) : null;
    const parsedLng = lng !== undefined && lng !== '' ? Number(lng) : null;
    const hasCoords = Number.isFinite(parsedLat) && Number.isFinite(parsedLng);
    const radius = Math.min(500, Math.max(1, Number(radiusKm) || 30));
    const selectedCategory = category && category !== 'All' ? normalizeCategory(category) : null;

    const pins = [];

    // 1. Live user-submitted incident reports with city or coordinates
    const rawIncidents = IncidentService.getAllForStats ? await IncidentService.getAllForStats() : [];
    const allIncidents = Array.isArray(rawIncidents) ? rawIncidents : [];
    for (const inc of allIncidents) {
      let pinLat = Number(inc.latitude);
      let pinLng = Number(inc.longitude);
      if (!Number.isFinite(pinLat) || !Number.isFinite(pinLng)) {
        if (!inc.city) continue;
        const cityMeta = INDIA_CITIES.find((c) => c.city.toLowerCase() === String(inc.city).toLowerCase());
        if (!cityMeta) continue;
        const seed = String(inc.public_reference || inc.id || '').split('').reduce((a, b) => a + b.charCodeAt(0), 0);
        pinLat = cityMeta.lat + ((seed % 11) - 5) * 0.008;
        pinLng = cityMeta.lng + (((seed * 7) % 11) - 5) * 0.008;
      }

      const normCat = normalizeCategory(inc.fraud_category);
      pins.push({
        id: `rep-${inc.public_reference || inc.id}`,
        source: 'user_report',
        sourceLabel: 'Verified User Report',
        city: inc.city || findNearestCity(pinLat, pinLng).city,
        state: inc.state || findNearestCity(pinLat, pinLng).state,
        locality: inc.locality || inc.city || 'Local Area',
        lat: pinLat,
        lng: pinLng,
        category: normCat,
        platform: inc.platform || inc.contact_channel || 'WhatsApp',
        summary: inc.title || (inc.sanitized_description || '').slice(0, 120) || `${normCat} incident reported.`,
        safetyTip: SAFETY_TIPS[normCat] || SAFETY_TIPS['UPI or Payment Fraud'],
        count: 1,
        createdAt: inc.created_at || inc.incident_date,
      });
    }

    // 2. Live community pings
    for (const ping of localPings) {
      let pinLat = Number(ping.latitude);
      let pinLng = Number(ping.longitude);
      if (!Number.isFinite(pinLat) || !Number.isFinite(pinLng)) {
        const cityMeta = INDIA_CITIES.find((c) => c.city.toLowerCase() === String(ping.city).toLowerCase());
        if (!cityMeta) continue;
        pinLat = cityMeta.lat;
        pinLng = cityMeta.lng;
      }
      const normCat = normalizeCategory(ping.fraud_category);
      pins.push({
        id: `ping-${ping.id}`,
        source: 'community_ping',
        sourceLabel: 'Live Community Sighting',
        city: ping.city,
        state: ping.state,
        locality: ping.locality || `${ping.city} area`,
        lat: pinLat,
        lng: pinLng,
        category: normCat,
        platform: ping.platform || 'WhatsApp',
        summary: `Community member reported a ${normCat} attempt via ${ping.platform || 'WhatsApp'}.`,
        safetyTip: SAFETY_TIPS[normCat] || SAFETY_TIPS['UPI or Payment Fraud'],
        count: 1,
        createdAt: ping.created_at,
      });
    }

    let result = pins;
    if (selectedCategory) {
      result = result.filter((p) => p.category === selectedCategory);
    }
    if (city && !hasCoords) {
      result = result.filter((p) => p.city.toLowerCase() === city.toLowerCase());
    }
    if (hasCoords) {
      result = result
        .map((p) => ({
          ...p,
          distanceKm: haversineKm(parsedLat, parsedLng, p.lat, p.lng),
        }))
        .filter((p) => p.distanceKm <= radius)
        .sort((a, b) => a.distanceKm - b.distanceKm);
    } else {
      result = result.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }

    const nearestCity = hasCoords ? findNearestCity(parsedLat, parsedLng) : null;

    return {
      userLocation: hasCoords ? { lat: parsedLat, lng: parsedLng, radiusKm: radius } : null,
      nearestCity: nearestCity ? { city: nearestCity.city, state: nearestCity.state, distanceKm: nearestCity.distanceKm } : null,
      totalPins: result.length,
      pins: result,
    };
  }

  static async recordPing({ city, fraud_category, platform, session_token, ip, lat, lng, locality }) {
    const parsedLat = lat !== undefined && lat !== null && lat !== '' ? Number(lat) : null;
    const parsedLng = lng !== undefined && lng !== null && lng !== '' ? Number(lng) : null;
    const hasCoords = Number.isFinite(parsedLat) && Number.isFinite(parsedLng);

    const trimmedCity = String(city || '').trim();
    let matchedCity = INDIA_CITIES.find(
      (c) => c.city.toLowerCase() === trimmedCity.toLowerCase()
    );

    if (!matchedCity && hasCoords) {
      matchedCity = findNearestCity(parsedLat, parsedLng);
    }

    if (!matchedCity) {
      const err = new Error('Please select a valid Indian city or enable live location.');
      err.statusCode = 400;
      throw err;
    }

    const normCategory = normalizeCategory(fraud_category);
    const actorKey = String(session_token || ip || 'anon').slice(0, 120);
    const cooldownKey = `${actorKey}::${matchedCity.city.toLowerCase()}::${normCategory.toLowerCase()}`;
    const lastTs = pingCooldowns.get(cooldownKey);
    if (lastTs && Date.now() - lastTs < PING_COOLDOWN_MS) {
      const waitMins = Math.max(1, Math.ceil((PING_COOLDOWN_MS - (Date.now() - lastTs)) / 60000));
      const err = new Error(`You already logged this sighting recently. Please wait about ${waitMins} minute${waitMins === 1 ? '' : 's'} before logging another.`);
      err.statusCode = 429;
      throw err;
    }

    const jittered = hasCoords
      ? privacyJitter(parsedLat, parsedLng)
      : privacyJitter(matchedCity.lat, matchedCity.lng);

    const pingRecord = {
      id: crypto.randomUUID(),
      city: matchedCity.city,
      state: matchedCity.state,
      region: matchedCity.region,
      locality: locality ? String(locality).trim().slice(0, 150) : (trimmedCity || `${matchedCity.city} area`),
      latitude: jittered.lat,
      longitude: jittered.lng,
      fraud_category: normCategory,
      platform: String(platform || 'WhatsApp').trim().slice(0, 80),
      session_token: String(session_token || '').slice(0, 120),
      created_at: new Date().toISOString(),
    };

    pingCooldowns.set(cooldownKey, Date.now());
    localPings.unshift(pingRecord);

    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        const { error } = await supabase.from('city_scam_pings').insert([pingRecord]);
        if (error && (error.message.includes('latitude') || error.message.includes('locality'))) {
          const { latitude, longitude, locality: _loc, ...fallback } = pingRecord;
          await supabase.from('city_scam_pings').insert([fallback]);
        }
      } catch {
        // Keep in-memory ping active even if migration hasn't been applied yet
      }
    }

    return pingRecord;
  }

  static async getAdminPings() {
    await syncPingsFromSupabase();
    return localPings.slice(0, 100);
  }

  static async deleteAdminPing(id) {
    const idx = localPings.findIndex((p) => p.id === id);
    if (idx === -1) {
      const err = new Error('Sighting not found.');
      err.statusCode = 404;
      throw err;
    }
    const [removed] = localPings.splice(idx, 1);
    if (isLiveSupabase && supabase && process.env.NODE_ENV !== 'test') {
      try {
        await supabase.from('city_scam_pings').delete().eq('id', id);
      } catch {
        // Ignore DB delete error if table not migrated yet
      }
    }
    return removed;
  }
}
