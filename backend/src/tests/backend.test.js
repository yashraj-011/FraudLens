import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeText, detectSensitiveContent } from '../utils/sanitizer.js';
import { calculateIncidentSimilarity } from '../utils/similarityEngine.js';
import { IncidentService } from '../services/incidentService.js';

test('PII Sanitizer: redacts phone numbers, emails, and cards', () => {
  const dirty = 'Contact me at victim@example.com or call +91 9876543210. Card was 4532-1234-5678-9010.';
  const cleaned = sanitizeText(dirty);

  assert.ok(!cleaned.includes('victim@example.com'));
  assert.ok(!cleaned.includes('9876543210'));
  assert.ok(!cleaned.includes('4532-1234-5678-9010'));
  assert.ok(cleaned.includes('[REDACTED_EMAIL]'));
  assert.ok(cleaned.includes('[REDACTED_PHONE]'));
  assert.ok(cleaned.includes('[REDACTED_CARD]'));
});

test('PII Detector: flags sensitive records for moderation review', () => {
  const result = detectSensitiveContent('Call 9876543210 immediately');
  assert.equal(result.hasSensitiveData, true);
  assert.ok(result.findings.includes('phone_number_detected'));
});

test('Similarity Engine: computes high score for similar investment scam', () => {
  const target = {
    title: 'WhatsApp trading group blocked withdrawal',
    description: 'Added to stock trading group with initial small profits. Asked for more funds then withdrawal blocked.',
    fraud_category: 'Investment Scam',
    platform: 'WhatsApp',
    contact_channel: 'WhatsApp',
    fraud_techniques: ['Initial profits on fake dashboard', 'Blocked withdrawal'],
    fraud_journey_stages: ['WhatsApp contact', 'Initial profits', 'Withdrawal blocked'],
  };

  const candidate = {
    title: 'Stock trading group with blocked withdrawal',
    description: 'Contacted through a messaging group with an offer to access stock tips. Small returns appeared before withdrawal was blocked.',
    fraud_category: 'Investment Scam',
    platform: 'WhatsApp',
    contact_channel: 'WhatsApp',
    fraud_techniques: ['Initial profits on fake dashboard', 'Blocked withdrawal'],
    fraud_journey_stages: ['WhatsApp contact', 'Initial profits', 'Withdrawal blocked'],
  };

  const sim = calculateIncidentSimilarity(target, candidate);
  assert.ok(sim.score >= 75, `Expected score >= 75, got ${sim.score}`);
  assert.ok(sim.isEligibleMatch);
  assert.ok(sim.matchingFeatures.length > 0);
});

test('Similarity Engine: rejects or heavily downweights completely unrelated categories', () => {
  const target = {
    title: 'WhatsApp trading group blocked withdrawal',
    description: 'Added to stock trading group with initial small profits.',
    fraud_category: 'Investment Scam',
    platform: 'WhatsApp',
  };

  const candidate = {
    title: 'Electricity bill disconnection threat link SMS',
    description: 'Received SMS claiming electricity will be disconnected tonight.',
    fraud_category: 'Phishing or Malicious Link',
    platform: 'Website',
  };

  const sim = calculateIncidentSimilarity(target, candidate);
  assert.ok(sim.score < 40, `Expected score < 40 for unrelated category, got ${sim.score}`);
});

test('IncidentService: creates incident and returns explainable matches', async () => {
  const newIncident = {
    title: 'Trading group asked for advance tax fee',
    fraud_category: 'Investment Scam',
    incident_date: '2025-03-08',
    platform: 'WhatsApp',
    description: 'Contacted via WhatsApp group offering high profits. Withdrew nothing because withdrawal was blocked.',
    category_questions: {
      initial_returns: 'Yes',
      additional_investment: 'Yes',
      withdrawal_blocked: 'Yes',
    },
    is_anonymous: true,
    consent_to_share: true,
  };

  const result = await IncidentService.createIncident(newIncident);
  assert.ok(result.incident.public_reference.startsWith('FL-25-'));
  assert.ok(result.matches.highest_similarity > 0);
  assert.ok(result.matches.matches.length > 0);
});

