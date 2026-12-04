process.env.NODE_ENV = 'test';
process.env.PORT = '0';

import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../app.js';

let server;
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('Integration: GET /api/health returns 200 OK and database status', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.status, 'ok');
  assert.ok(data.database);
});

test('Integration: GET /api/knowledge-base/categories returns all 8 categories', async () => {
  const res = await fetch(`${baseUrl}/knowledge-base/categories`);
  assert.equal(res.status, 200);
  const json = await res.json();
  assert.equal(json.success, true);
  assert.equal(json.data.length, 8);
  assert.ok(json.data.some((c) => c.name === 'Investment Scam'));
});

test('Integration: GET /api/knowledge-base/journeys/Investment Scam returns 6 stages', async () => {
  const res = await fetch(`${baseUrl}/knowledge-base/journeys/Investment%20Scam`);
  assert.equal(res.status, 200);
  const json = await res.json();
  assert.equal(json.success, true);
  assert.equal(json.data.stages.length, 6);
  assert.equal(json.data.stages[0].name, 'Unexpected contact');
});

test('Integration: GET /api/knowledge-base/safety/Investment Scam returns official resources and 1930 helpline', async () => {
  const res = await fetch(`${baseUrl}/knowledge-base/safety/Investment%20Scam`);
  assert.equal(res.status, 200);
  const json = await res.json();
  assert.equal(json.success, true);
  assert.ok(json.data.steps.length >= 4);
  assert.ok(json.data.officialChannels.some((ch) => ch.contact === '1930'));
});

test('Integration: GET /api/stats/overview returns KPIs and distribution data', async () => {
  const res = await fetch(`${baseUrl}/stats/overview`);
  assert.equal(res.status, 200);
  const json = await res.json();
  assert.equal(json.success, true);
  assert.ok(json.data.kpis.total_reported);
  assert.ok(json.data.category_distribution.length > 0);
});

test('Integration: POST /api/incidents creates report with sanitization & reference ID', async () => {
  const payload = {
    title: 'Investment group fraud via WhatsApp',
    fraud_category: 'Investment Scam',
    incident_date: '2025-03-08',
    platform: 'WhatsApp',
    contact_channel: 'WhatsApp',
    loss_range: '₹25,000 - ₹50,000',
    reported_loss_amount: 35000,
    description: 'Contacted by user at victim@domain.com, call +91 9876543210. Deposited funds but withdrawal was blocked.',
    category_questions: {
      initial_returns: 'Yes',
      additional_investment: 'Yes',
      withdrawal_blocked: 'Yes',
    },
    is_anonymous: true,
    consent_to_share: true,
  };

  const res = await fetch(`${baseUrl}/incidents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  assert.equal(res.status, 201);
  const json = await res.json();
  assert.equal(json.success, true);
  assert.ok(json.data.public_reference.startsWith('FL-25-'));

  assert.ok(!json.data.sanitized_description.includes('victim@domain.com'));
  assert.ok(!json.data.sanitized_description.includes('9876543210'));
  assert.ok(json.data.sanitized_description.includes('[REDACTED_EMAIL]'));
  assert.ok(json.data.sanitized_description.includes('[REDACTED_PHONE]'));

  assert.ok(json.data.highest_similarity > 0);
  assert.ok(json.data.matches.length > 0);
});

test('Integration: POST /api/incidents rejects invalid input (validation error)', async () => {
  const invalidPayload = {
    title: 'X',
    fraud_category: '',
    incident_date: 'invalid-date',
    platform: '',
    description: 'short',
  };

  const res = await fetch(`${baseUrl}/incidents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(invalidPayload),
  });

  assert.equal(res.status, 400);
  const json = await res.json();
  assert.equal(json.success, false);
  assert.equal(json.error, 'Validation failed');
});

test('Integration: GET /api/incidents returns published and filtered results', async () => {
  const res = await fetch(`${baseUrl}/incidents?category=Investment%20Scam`);
  assert.equal(res.status, 200);
  const json = await res.json();
  assert.equal(json.success, true);
  assert.ok(Array.isArray(json.data));
  assert.ok(json.data.every((i) => i.fraud_category === 'Investment Scam'));
});

test('Integration: Admin routes reject unauthenticated requests with 401', async () => {
  const queueRes = await fetch(`${baseUrl}/incidents/admin/queue`);
  assert.equal(queueRes.status, 401);
  const queueJson = await queueRes.json();
  assert.equal(queueJson.success, false);

  const patchRes = await fetch(`${baseUrl}/incidents/admin/FL-240184`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ publication_status: 'published', verification_status: 'screened' }),
  });
  assert.equal(patchRes.status, 401);
});
