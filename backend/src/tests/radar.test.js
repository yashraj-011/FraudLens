import test from 'node:test';
import assert from 'node:assert/strict';
import { RadarService, INDIA_CITIES } from '../services/radarService.js';

test('RadarService: getCitiesCatalog returns all 24 Indian cities across regions', () => {
  const catalog = RadarService.getCitiesCatalog();
  assert.equal(catalog.length, INDIA_CITIES.length);
  assert.ok(catalog.length >= 20);
  const regions = new Set(catalog.map((c) => c.region));
  assert.ok(regions.has('North'));
  assert.ok(regions.has('West'));
  assert.ok(regions.has('South'));
  assert.ok(regions.has('East'));
  assert.ok(regions.has('Central'));
  assert.ok(regions.has('North-East'));
});

test('RadarService: recordPing dynamically increments city count and getNearbyPins sorts by GPS distance', async () => {
  const before = await RadarService.getRadarSummary({ range: '30d' });
  const puneBefore = before.cities.find((c) => c.city === 'Pune');
  assert.ok(puneBefore);

  const ping = await RadarService.recordPing({
    city: 'Pune',
    fraud_category: 'Digital Arrest / KYC',
    platform: 'WhatsApp',
    lat: 18.5074,
    lng: 73.8077,
    locality: 'Kothrud',
    session_token: 'test-session',
  });
  assert.equal(ping.city, 'Pune');
  assert.equal(ping.state, 'Maharashtra');
  assert.equal(ping.locality, 'Kothrud');

  const after = await RadarService.getRadarSummary({ range: '30d' });
  const puneAfter = after.cities.find((c) => c.city === 'Pune');
  assert.equal(puneAfter.livePingCount, puneBefore.livePingCount + 1);
  assert.equal(puneAfter.totalSignals, puneBefore.totalSignals + 1);

  const nearby = await RadarService.getNearbyPins({
    lat: 18.5204,
    lng: 73.8567,
    radiusKm: 25,
    category: 'All',
  });
  assert.equal(nearby.nearestCity.city, 'Pune');
  assert.ok(nearby.pins.some((p) => p.locality === 'Kothrud'));
  assert.ok(nearby.pins.every((p) => typeof p.distanceKm === 'number' && p.distanceKm <= 25));

  await assert.rejects(
    () => RadarService.recordPing({ city: 'Atlantis', fraud_category: 'Job Scam' }),
    (err) => err.statusCode === 400
  );
});

test('RadarService: getRadarSummary supports region filtering', async () => {
  const westOnly = await RadarService.getRadarSummary({ category: 'All', range: '7d', region: 'West' });
  assert.ok(westOnly.cities.length > 0);
  assert.ok(westOnly.cities.every((c) => c.region === 'West'));
});

test('RadarService: enforces 5-minute anti-spam cooldown and supports admin ping deletion', async () => {
  const created = await RadarService.recordPing({
    city: 'Mumbai',
    fraud_category: 'Job Scam',
    platform: 'Telegram',
    lat: 19.1364,
    lng: 72.8296,
    locality: 'Andheri West',
    session_token: 'cooldown-test-session',
  });
  assert.equal(created.city, 'Mumbai');

  // Immediate duplicate from same session + city + category should return 429
  await assert.rejects(
    () =>
      RadarService.recordPing({
        city: 'Mumbai',
        fraud_category: 'Job Scam',
        platform: 'Telegram',
        session_token: 'cooldown-test-session',
      }),
    (err) => err.statusCode === 429
  );

  // Admin can list and delete the ping
  const adminList = await RadarService.getAdminPings();
  assert.ok(adminList.some((p) => p.id === created.id));

  const removed = await RadarService.deleteAdminPing(created.id);
  assert.equal(removed.id, created.id);
});
